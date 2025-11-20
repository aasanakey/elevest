export const formatMoney = (amount: number, currency: string = 'USD') => { 
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
    }).format(amount);
}

export const formatPercentage = (percentage: number, minimumFractionDigits: number = 2, maximumFractionDigits: number = 2) => {
    return new Intl.NumberFormat('en-US', {
        style: 'percent',
        minimumFractionDigits: minimumFractionDigits,
        maximumFractionDigits: maximumFractionDigits,
    }).format(percentage);
}