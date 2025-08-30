import { Directive } from '@angular/core';
import { NG_VALIDATORS, Validator, AbstractControl, ValidationErrors } from '@angular/forms';

@Directive({
  selector: '[appNameValidator]',
  providers: [{ provide: NG_VALIDATORS, useExisting: NameValidatorDirective, multi: true }]
})
export class NameValidatorDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    const value = control.value || '';
    const hasSequence = /(abc|123)/i.test(value);
    const onlySpecialChar = /^[^a-zA-Z0-9]+$/.test(value);

    if (hasSequence) return { invalidSequence: true };
    if (onlySpecialChar) return { onlySpecialChar: true };
    return null;
  }
}