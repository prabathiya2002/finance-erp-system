package com.erp.finance.service;

import com.erp.finance.domain.*;
import com.erp.finance.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class APService {
    private final APInvoiceRepository apInvoiceRepository;
    private final APPaymentRepository apPaymentRepository;
    private final VendorRepository vendorRepository;
    private final JournalRepository journalRepository;
    private final AccountRepository accountRepository;
    private final PostingService postingService;

    public APService(APInvoiceRepository apInvoiceRepository,
                     APPaymentRepository apPaymentRepository,
                     VendorRepository vendorRepository,
                     JournalRepository journalRepository,
                     AccountRepository accountRepository,
                     PostingService postingService) {
        this.apInvoiceRepository = apInvoiceRepository;
        this.apPaymentRepository = apPaymentRepository;
        this.vendorRepository = vendorRepository;
        this.journalRepository = journalRepository;
        this.accountRepository = accountRepository;
        this.postingService = postingService;
    }

    public List<APInvoice> getAllInvoices() {
        List<APInvoice> invoices = new ArrayList<>();
        apInvoiceRepository.findAll().forEach(invoice -> {
            // Set vendor name
            vendorRepository.findById(invoice.getVendorId()).ifPresent(vendor -> {
                invoice.setVendorName(vendor.getName());
            });
            invoices.add(invoice);
        });
        return invoices;
    }

    public APInvoice getInvoiceById(String id) {
        APInvoice invoice = apInvoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));
        vendorRepository.findById(invoice.getVendorId()).ifPresent(vendor -> {
            invoice.setVendorName(vendor.getName());
        });
        return invoice;
    }

    @Transactional
    public APInvoice createInvoice(APInvoice invoice) {
        if (apInvoiceRepository.existsByInvoiceNumber(invoice.getInvoiceNumber())) {
            throw new RuntimeException("Invoice number already exists");
        }
        
        // Save invoice first
        APInvoice saved = apInvoiceRepository.save(invoice);
        
        // Create journal entry for AP invoice
        // Debit: Expense Account (or asset if inventory)
        // Credit: Accounts Payable
        createAPInvoiceJournalEntry(saved);
        
        return saved;
    }
    
    private void createAPInvoiceJournalEntry(APInvoice invoice) {
        // Find accounts
        Account expenseAccount = findOrCreateAccount("5000", "Operating Expenses", AccountType.EXPENSE);
        
        // Get vendor-specific AP account
        Vendor vendor = vendorRepository.findById(invoice.getVendorId())
                .orElseThrow(() -> new RuntimeException("Vendor not found"));
        
        Account vendorAccount;
        if (vendor.getAccountId() != null) {
            vendorAccount = accountRepository.findById(vendor.getAccountId())
                    .orElseThrow(() -> new RuntimeException("Vendor account not found"));
        } else {
            // Fallback to control account
            vendorAccount = findOrCreateAccount("2100", "Accounts Payable - Control", AccountType.LIABILITY);
        }
        
        // Create journal entry
        JournalEntry journal = new JournalEntry();
        journal.setDate(invoice.getInvoiceDate());
        journal.setPeriod(invoice.getInvoiceDate().format(DateTimeFormatter.ofPattern("yyyy-MM")));
        journal.setStatus(JournalStatus.POSTED);
        
        // Debit expense
        JournalLine expenseLine = new JournalLine();
        expenseLine.setJournal(journal);
        expenseLine.setAccountId(expenseAccount.getId());
        expenseLine.setDebit(invoice.getAmount());
        expenseLine.setCredit(BigDecimal.ZERO);
        expenseLine.setDescription("AP Invoice: " + invoice.getInvoiceNumber() + " - " + vendor.getName());
        
        // Credit vendor-specific AP account
        JournalLine apLine = new JournalLine();
        apLine.setJournal(journal);
        apLine.setAccountId(vendorAccount.getId());
        apLine.setDebit(BigDecimal.ZERO);
        apLine.setCredit(invoice.getAmount());
        apLine.setDescription("AP Invoice: " + invoice.getInvoiceNumber() + " - " + vendor.getName());
        
        journal.getLines().add(expenseLine);
        journal.getLines().add(apLine);
        
        journalRepository.save(journal);
        
        // Post to GL
        postingService.applyLineToAccount(expenseLine);
        postingService.applyLineToAccount(apLine);
    }
    
    private void createAPPaymentJournalEntry(APPayment payment, APInvoice invoice) {
        // Get vendor-specific AP account
        Vendor vendor = vendorRepository.findById(invoice.getVendorId())
                .orElseThrow(() -> new RuntimeException("Vendor not found"));
        
        Account vendorAccount;
        if (vendor.getAccountId() != null) {
            vendorAccount = accountRepository.findById(vendor.getAccountId())
                    .orElseThrow(() -> new RuntimeException("Vendor account not found"));
        } else {
            vendorAccount = findOrCreateAccount("2100", "Accounts Payable - Control", AccountType.LIABILITY);
        }
        
        Account cashAccount = findOrCreateAccount("1000", "Cash and Bank", AccountType.ASSET);
        
        // Create journal entry
        JournalEntry journal = new JournalEntry();
        journal.setDate(payment.getPaymentDate());
        journal.setPeriod(payment.getPaymentDate().format(DateTimeFormatter.ofPattern("yyyy-MM")));
        journal.setStatus(JournalStatus.POSTED);
        
        // Debit vendor-specific AP (reduce liability)
        JournalLine apLine = new JournalLine();
        apLine.setJournal(journal);
        apLine.setAccountId(vendorAccount.getId());
        apLine.setDebit(payment.getAmount());
        apLine.setCredit(BigDecimal.ZERO);
        apLine.setDescription("AP Payment: " + invoice.getInvoiceNumber() + " - " + vendor.getName());
        
        // Credit Cash (reduce asset)
        JournalLine cashLine = new JournalLine();
        cashLine.setJournal(journal);
        cashLine.setAccountId(cashAccount.getId());
        cashLine.setDebit(BigDecimal.ZERO);
        cashLine.setCredit(payment.getAmount());
        cashLine.setDescription("AP Payment: " + invoice.getInvoiceNumber() + " - " + vendor.getName());
        
        journal.getLines().add(apLine);
        journal.getLines().add(cashLine);
        
        journalRepository.save(journal);
        
        // Post to GL
        postingService.applyLineToAccount(apLine);
        postingService.applyLineToAccount(cashLine);
    }
    
    private Account findOrCreateAccount(String code, String name, AccountType type) {
        for (Account account : accountRepository.findAll()) {
            if (account.getCode().equals(code)) {
                return account;
            }
        }
        
        // Create account if not found
        Account newAccount = new Account();
        newAccount.setCode(code);
        newAccount.setName(name);
        newAccount.setType(type);
        newAccount.setBalance(BigDecimal.ZERO);
        newAccount.setStatus("Active");
        return accountRepository.save(newAccount);
    }

    @Transactional
    public APInvoice updateInvoice(String id, APInvoice updatedInvoice) {
        APInvoice existing = apInvoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));

        if (existing.getStatus() == APInvoice.InvoiceStatus.REVERSED) {
            throw new RuntimeException("Cannot edit a reversed invoice");
        }

        if (existing.getStatus() == APInvoice.InvoiceStatus.PAID) {
            throw new RuntimeException("Cannot edit an invoice after payment");
        }

        if (updatedInvoice.getAmount() != null && existing.getAmount() != null
                && updatedInvoice.getAmount().compareTo(existing.getAmount()) != 0) {
            throw new RuntimeException("Cannot change invoice amount after posting; create an adjustment entry");
        }
        
        existing.setVendorId(updatedInvoice.getVendorId());
        existing.setInvoiceNumber(updatedInvoice.getInvoiceNumber());
        existing.setInvoiceDate(updatedInvoice.getInvoiceDate());
        existing.setDueDate(updatedInvoice.getDueDate());
        existing.setDescription(updatedInvoice.getDescription());

        // Preserve posted financial and settlement state.
        existing.setAmount(existing.getAmount());
        existing.setStatus(existing.getStatus());
        
        return apInvoiceRepository.save(existing);
    }

    @Transactional
    public void deleteInvoice(String id) {
        APInvoice invoice = apInvoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));

        throw new RuntimeException(
            "AP invoices are posted to the ledger at creation and cannot be deleted. Create a reversing journal/credit note instead: "
                + invoice.getInvoiceNumber());
    }

    @Transactional
    public APInvoice reverseInvoice(String id, String reason) {
        APInvoice invoice = apInvoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));

        if (invoice.getStatus() == APInvoice.InvoiceStatus.REVERSED) {
            throw new RuntimeException("Invoice is already reversed");
        }

        if (invoice.getStatus() == APInvoice.InvoiceStatus.PAID) {
            throw new RuntimeException("Cannot reverse a paid AP invoice. Reverse payment first.");
        }

        Account expenseAccount = findOrCreateAccount("5000", "Operating Expenses", AccountType.EXPENSE);

        Vendor vendor = vendorRepository.findById(invoice.getVendorId())
                .orElseThrow(() -> new RuntimeException("Vendor not found"));

        Account vendorAccount;
        if (vendor.getAccountId() != null) {
            vendorAccount = accountRepository.findById(vendor.getAccountId())
                    .orElseThrow(() -> new RuntimeException("Vendor account not found"));
        } else {
            vendorAccount = findOrCreateAccount("2100", "Accounts Payable - Control", AccountType.LIABILITY);
        }

        LocalDate reversalDate = LocalDate.now();
        String reversalNote = (reason == null || reason.isBlank()) ? "Reversal" : reason.trim();

        JournalEntry journal = new JournalEntry();
        journal.setDate(reversalDate);
        journal.setPeriod(reversalDate.format(DateTimeFormatter.ofPattern("yyyy-MM")));
        journal.setStatus(JournalStatus.POSTED);

        // Reverse original AP invoice posting: Dr AP, Cr Expense.
        JournalLine apDebitLine = new JournalLine();
        apDebitLine.setJournal(journal);
        apDebitLine.setAccountId(vendorAccount.getId());
        apDebitLine.setDebit(invoice.getAmount());
        apDebitLine.setCredit(BigDecimal.ZERO);
        apDebitLine.setDescription("AP Invoice Reversal: " + invoice.getInvoiceNumber() + " - " + vendor.getName());

        JournalLine expenseCreditLine = new JournalLine();
        expenseCreditLine.setJournal(journal);
        expenseCreditLine.setAccountId(expenseAccount.getId());
        expenseCreditLine.setDebit(BigDecimal.ZERO);
        expenseCreditLine.setCredit(invoice.getAmount());
        expenseCreditLine.setDescription("AP Invoice Reversal: " + invoice.getInvoiceNumber() + " - " + reversalNote);

        journal.getLines().add(apDebitLine);
        journal.getLines().add(expenseCreditLine);
        journalRepository.save(journal);

        postingService.applyLineToAccount(apDebitLine);
        postingService.applyLineToAccount(expenseCreditLine);

        invoice.setStatus(APInvoice.InvoiceStatus.REVERSED);
        return apInvoiceRepository.save(invoice);
    }

    @Transactional
    public void payInvoice(String id) {
        APInvoice invoice = apInvoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));

        if (invoice.getStatus() == APInvoice.InvoiceStatus.REVERSED) {
            throw new RuntimeException("Cannot pay a reversed invoice");
        }

        if (invoice.getStatus() == APInvoice.InvoiceStatus.PAID) {
            throw new RuntimeException("Invoice is already paid");
        }

        if (invoice.getAmount() == null || invoice.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Invoice amount must be greater than zero");
        }
        
        invoice.setStatus(APInvoice.InvoiceStatus.PAID);
        apInvoiceRepository.save(invoice);
        
        // Create payment record
        APPayment payment = new APPayment();
        payment.setInvoiceId(id);
        payment.setPaymentDate(LocalDate.now());
        payment.setAmount(invoice.getAmount());
        payment.setPaymentMethod("System");
        payment.setReference("Payment-" + id);
        payment.setInvoiceNumber(invoice.getInvoiceNumber());
        vendorRepository.findById(invoice.getVendorId()).ifPresent(vendor -> payment.setVendorName(vendor.getName()));
        apPaymentRepository.save(payment);

        // Post payment to GL: Dr AP, Cr Cash
        createAPPaymentJournalEntry(payment, invoice);
    }

    public List<APPayment> getPaymentHistory() {
        List<APPayment> payments = new ArrayList<>();
        apPaymentRepository.findAll().forEach(payment -> {
            // Set invoice and vendor details
            apInvoiceRepository.findById(payment.getInvoiceId()).ifPresent(invoice -> {
                payment.setInvoiceNumber(invoice.getInvoiceNumber());
                vendorRepository.findById(invoice.getVendorId()).ifPresent(vendor -> {
                    payment.setVendorName(vendor.getName());
                });
            });
            payments.add(payment);
        });
        return payments;
    }

    // Vendor methods
    public List<Vendor> getAllVendors() {
        List<Vendor> vendors = new ArrayList<>();
        vendorRepository.findAll().forEach(vendor -> {
            // Calculate vendor balance from their account
            if (vendor.getAccountId() != null) {
                accountRepository.findById(vendor.getAccountId()).ifPresent(account -> {
                    vendor.setBalance(account.getBalance());
                });
            }
            vendors.add(vendor);
        });
        return vendors;
    }

    public Vendor getVendorById(String id) {
        return vendorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vendor not found"));
    }

    @Transactional
    public Vendor createVendor(Vendor vendor) {
        // Create vendor account in Chart of Accounts
        Account vendorAccount = new Account();
        vendorAccount.setCode("2100-" + System.currentTimeMillis()); // Unique code
        vendorAccount.setName("AP - " + vendor.getName());
        vendorAccount.setType(AccountType.LIABILITY);
        vendorAccount.setSubType("Accounts Payable");
        vendorAccount.setBalance(BigDecimal.ZERO);
        vendorAccount.setStatus("Active");
        
        // Find or create parent AP account
        Account parentAP = findOrCreateAccount("2100", "Accounts Payable - Control", AccountType.LIABILITY);
        vendorAccount.setParentId(parentAP.getId());
        
        Account savedAccount = accountRepository.save(vendorAccount);
        vendor.setAccountId(savedAccount.getId());
        
        return vendorRepository.save(vendor);
    }

    @Transactional
    public Vendor updateVendor(String id, Vendor updatedVendor) {
        Vendor existing = vendorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vendor not found"));
        
        existing.setName(updatedVendor.getName());
        existing.setContactPerson(updatedVendor.getContactPerson());
        existing.setEmail(updatedVendor.getEmail());
        existing.setPhone(updatedVendor.getPhone());
        existing.setAddress(updatedVendor.getAddress());
        existing.setStatus(updatedVendor.getStatus());
        
        return vendorRepository.save(existing);
    }

    @Transactional
    public void deleteVendor(String id) {
        vendorRepository.deleteById(id);
    }
}
