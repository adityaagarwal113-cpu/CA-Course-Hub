import { NormalizedItem, ValidationReport } from './types';
import { Course, Combo } from '../../types';

export class Validator {
  public static validate(item: NormalizedItem): ValidationReport {
    const errors: string[] = [];
    const warnings: string[] = [];

    const data: Partial<Course> | Partial<Combo> = item.isCombo ? item.comboData! : item.courseData!;

    // 1. Title / Name Validation
    const name = item.isCombo ? (data as Partial<Combo>).comboName : (data as Partial<Course>).courseName;
    if (!name || name.trim().length === 0) {
      errors.push('Product name is required.');
    } else if (name.trim().length < 5) {
      warnings.push('Product name appears unusually short.');
    }

    // 2. Provider ID
    if (!data.providerId) {
      errors.push('Provider identifier is missing.');
    }

    // 3. Faculty Name
    if (!data.facultyName || data.facultyName.trim().length === 0) {
      errors.push('Faculty name is required.');
    }

    // 4. CA Level Validation
    const validLevels = ['CA Foundation', 'CA Intermediate', 'CA Final'];
    if (!data.level || !validLevels.includes(data.level)) {
      errors.push(`Invalid CA Level: ${data.level}. Must be one of: ${validLevels.join(', ')}`);
    }

    // 5. Pricing Validation
    const mrp = data.mrp ?? 0;
    const partnerPrice = data.partnerPrice ?? 0;

    if (typeof mrp !== 'number' || isNaN(mrp) || mrp <= 0) {
      errors.push(`Invalid MRP: ₹${mrp}. Must be greater than 0.`);
    }

    if (typeof partnerPrice !== 'number' || isNaN(partnerPrice) || partnerPrice < 0) {
      errors.push(`Invalid Partner Price: ₹${partnerPrice}. Cannot be negative.`);
    }

    if (partnerPrice > mrp) {
      errors.push(`Partner Price (₹${partnerPrice}) cannot exceed Retail MRP (₹${mrp}).`);
    }

    if (mrp > 0 && partnerPrice < mrp * 0.2) {
      warnings.push(`Partner price is over 80% below MRP (₹${partnerPrice} vs ₹${mrp}). Verify if intentional.`);
    }

    // 6. Attempt Validation
    if (!data.attempt || data.attempt.trim().length === 0) {
      errors.push('Target exam attempt cycle is required.');
    }

    // 7. Mode Validation
    const validModes = ['Google Drive', 'Pen Drive', 'Mobile App', 'Live Stream', 'Face to Face'];
    if (!data.mode || !validModes.includes(data.mode)) {
      errors.push(`Invalid course delivery mode: ${data.mode}`);
    }

    // 8. Validity Validation
    if (!data.validity || data.validity.trim().length === 0) {
      errors.push('Validity period specification is required.');
    }

    // 9. Combo Inclusions
    if (item.isCombo) {
      const combo = data as Partial<Combo>;
      if (!combo.subjects || combo.subjects.length < 2) {
        warnings.push('Combo course lists fewer than 2 distinct subjects.');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}
