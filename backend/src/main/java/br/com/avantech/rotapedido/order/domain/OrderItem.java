package br.com.avantech.rotapedido.order.domain;

public record OrderItem(String description, int quantity) {
    public OrderItem {
        description = checkedText(description, 1, 150);
        if (quantity < 1 || quantity > 99) throw new OrderException(OrderException.Reason.INVALID);
    }

    public static String checkedText(String value, int min, int max) {
        String text = value == null ? "" : value.strip();
        if (text.length() < min
                || text.length() > max
                || text.codePoints().anyMatch(Character::isISOControl)) {
            throw new OrderException(OrderException.Reason.INVALID);
        }
        return text;
    }
}
