// The API refuses values outside these limits, except for weight, where it only
// asks for more than 0.
export const LIMITS = {
    age: { min: 14, max: 81 },
    height: { min: 101, max: 300 },
    weight: { min: 30, max: 150 },
    bodyFat: { min: 0, max: 50 },
};

const LABELS = {
    age: ['Age', 'years'],
    height: ['Height', 'cm'],
    weight: ['Weight', 'kg'],
    bodyFat: ['Body fat', '%'],
};

// The message to show when a value is missing or outside its limits, or null.
export function limitError(field, value) {
    const { min, max } = LIMITS[field];
    const [label, unit] = LABELS[field];
    const text = String(value ?? '').trim();
    const number = Number(text);
    return text === '' || Number.isNaN(number) || number < min || number > max
        ? `${label} must be between ${min} and ${max} ${unit}`
        : null;
}
