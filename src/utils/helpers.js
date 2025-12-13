
export const capitalizeFirst = (str) => {

    if (typeof str !== 'string') return str;
    
    return str.charAt(0).toUpperCase() + str.slice(1);
};

export const currencyFormat = (num) => {

    if (typeof num !== 'number') return String(num);

    return num.toLocaleString('en-PH', {
        style: 'currency',
        currency: 'PHP',
        minimumFractionalDigits: 2,
        maximumFractionalDigits: 2,
    });
};

export const sanitizeNumericInput = (value, allowDecimal = true) => {
    let sanitized = value;
    
    if (allowDecimal) {
        // Allow numbers and one decimal point
        sanitized = sanitized.replace(/[^0-9.]/g, '');
        
        // Ensure only one decimal point
        const decimalCount = (sanitized.match(/\./g) || []).length;
        if (decimalCount > 1) {
            sanitized = sanitized.substring(0, sanitized.lastIndexOf('.'));
        }
        
        // Limit to 2 decimal places
        if (sanitized.includes('.')) {
            const [integer, decimal] = sanitized.split('.');
            if (decimal && decimal.length > 2) {
                sanitized = `${integer}.${decimal.substring(0, 2)}`;
            }
        }
    } else {
        // Allow only whole numbers
        sanitized = sanitized.replace(/[^0-9]/g, '');
    }
    
    // Remove leading zeros (except for decimal numbers like 0.5)
    if (sanitized.length > 1 && sanitized[0] === '0' && sanitized[1] !== '.') {
        sanitized = sanitized.substring(1);
    }
    
    return sanitized;
};
