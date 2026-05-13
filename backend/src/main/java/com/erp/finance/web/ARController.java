package com.erp.finance.web;

import com.erp.finance.domain.ARInvoice;
import com.erp.finance.domain.ARPayment;
import com.erp.finance.domain.Customer;
import com.erp.finance.service.ARService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ar")
public class ARController {
    private final ARService arService;

    public ARController(ARService arService) {
        this.arService = arService;
    }

    // Invoice endpoints
    @GetMapping("/invoices")
    public List<ARInvoice> getAllInvoices() {
        return arService.getAllInvoices();
    }

    @GetMapping("/invoices/{id}")
    public ResponseEntity<ARInvoice> getInvoiceById(@PathVariable("id") String id) {
        try {
            return ResponseEntity.ok(arService.getInvoiceById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/invoices")
    public ResponseEntity<ARInvoice> createInvoice(@RequestBody ARInvoice invoice) {
        try {
            ARInvoice created = arService.createInvoice(invoice);
            return ResponseEntity.created(URI.create("/api/ar/invoices/" + created.getId())).body(created);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/invoices/{id}")
    public ResponseEntity<ARInvoice> updateInvoice(@PathVariable("id") String id, @RequestBody ARInvoice invoice) {
        try {
            ARInvoice updated = arService.updateInvoice(id, invoice);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/invoices/{id}")
    public ResponseEntity<Void> deleteInvoice(@PathVariable("id") String id) {
        try {
            arService.deleteInvoice(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/invoices/{id}/reverse")
    public ResponseEntity<?> reverseInvoice(@PathVariable("id") String id, @RequestBody(required = false) Map<String, String> request) {
        try {
            String reason = request != null ? request.get("reason") : null;
            ARInvoice reversed = arService.reverseInvoice(id, reason);
            return ResponseEntity.ok(reversed);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // Invoice with items endpoints
    @GetMapping("/invoices/{id}/with-items")
    public ResponseEntity<ARInvoiceDTO> getInvoiceWithItems(@PathVariable("id") String id) {
        try {
            return ResponseEntity.ok(arService.getInvoiceWithItems(id));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/invoices/with-items")
    public ResponseEntity<ARInvoiceDTO> createInvoiceWithItems(@RequestBody ARInvoiceDTO invoiceDTO) {
        try {
            ARInvoiceDTO created = arService.createInvoiceWithItems(invoiceDTO);
            return ResponseEntity.created(URI.create("/api/ar/invoices/" + created.getInvoice().getId())).body(created);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/invoices/{id}/with-items")
    public ResponseEntity<ARInvoiceDTO> updateInvoiceWithItems(@PathVariable("id") String id, @RequestBody ARInvoiceDTO invoiceDTO) {
        try {
            ARInvoiceDTO updated = arService.updateInvoiceWithItems(id, invoiceDTO);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Payment endpoints
    @PostMapping("/payments")
    public ResponseEntity<Void> recordPayment(@RequestBody ARPayment payment) {
        try {
            arService.recordPayment(payment);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/payments")
    public List<ARPayment> getPaymentHistory() {
        return arService.getPaymentHistory();
    }

    // Customer endpoints
    @GetMapping("/customers")
    public List<Customer> getAllCustomers() {
        return arService.getAllCustomers();
    }

    @GetMapping("/customers/{id}")
    public ResponseEntity<Customer> getCustomerById(@PathVariable("id") String id) {
        try {
            return ResponseEntity.ok(arService.getCustomerById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/customers")
    public ResponseEntity<Customer> createCustomer(@RequestBody Customer customer) {
        Customer created = arService.createCustomer(customer);
        return ResponseEntity.created(URI.create("/api/ar/customers/" + created.getId())).body(created);
    }

    @PutMapping("/customers/{id}")
    public ResponseEntity<Customer> updateCustomer(@PathVariable("id") String id, @RequestBody Customer customer) {
        try {
            Customer updated = arService.updateCustomer(id, customer);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/customers/{id}")
    public ResponseEntity<Void> deleteCustomer(@PathVariable("id") String id) {
        arService.deleteCustomer(id);
        return ResponseEntity.noContent().build();
    }
}
