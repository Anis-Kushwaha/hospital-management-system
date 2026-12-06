package com.hms.hmsbackend.dto;

import com.hms.hmsbackend.entity.Bill;
import com.hms.hmsbackend.entity.BillItem;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record BillResponse(
        Long billId,
        Long appointmentId,
        String appointmentToken,
        String status,
        BigDecimal totalAmount,
        LocalDateTime finalizedAt,
        List<BillItemResponse> items
) {
    public static BillResponse from(Bill bill) {
        return new BillResponse(
                bill.getId(),
                bill.getAppointment().getId(),
                bill.getAppointment().getToken(),
                bill.getStatus().name(),
                bill.getTotalAmount(),
                bill.getFinalizedAt(),
                bill.getItems().stream()
                        .map(BillItemResponse::from)
                        .toList()
        );
    }

    public record BillItemResponse(
            Long id,
            String type,
            String description,
            Integer quantity,
            BigDecimal unitPrice,
            BigDecimal lineTotal
    ) {
        public static BillItemResponse from(BillItem item) {
            return new BillItemResponse(
                    item.getId(),
                    item.getItemType().name(),
                    item.getDescription(),
                    item.getQuantity(),
                    item.getUnitPrice(),
                    item.getLineTotal()
            );
        }
    }
}
