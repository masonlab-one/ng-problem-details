import { HttpErrorResponse } from '@angular/common/http';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { toApiProblem } from '@masonlab/ng-problem-details';
import { applyProblemToForm } from './apply-problem-to-form';

function problemWith(errors: unknown) {
  return toApiProblem(new HttpErrorResponse({ status: 400, error: { title: 'Invalid', errors } }));
}

function orderForm() {
  return new FormGroup({
    email: new FormControl('', { nonNullable: true }),
    address: new FormGroup({ city: new FormControl('', { nonNullable: true }) }),
    lines: new FormArray([
      new FormGroup({ quantity: new FormControl(1, { nonNullable: true }) }),
      new FormGroup({ quantity: new FormControl(2, { nonNullable: true }) }),
    ]),
  });
}

describe('applyProblemToForm', () => {
  it('puts ASP.NET Core field errors on the matching controls, ignoring case', () => {
    const form = orderForm();
    const unmatched = applyProblemToForm(
      form,
      problemWith({
        Email: ['Email is taken.'],
        'Address.City': ['Unknown city.'],
        'Lines[1].Quantity': ['Out of stock.'],
      }),
    );

    expect(unmatched).toEqual([]);
    expect(form.controls.email.errors).toEqual({ server: ['Email is taken.'] });
    expect(form.controls.address.controls.city.errors).toEqual({ server: ['Unknown city.'] });
    expect(form.controls.lines.at(1).controls.quantity.errors).toEqual({ server: ['Out of stock.'] });
    expect(form.controls.lines.at(0).controls.quantity.errors).toBeNull();
    expect(form.controls.email.touched).toBe(true);
    expect(form.valid).toBe(false);
  });

  it('follows RFC 9457 JSON pointers', () => {
    const form = orderForm();
    applyProblemToForm(form, problemWith([{ pointer: '#/lines/0/quantity', detail: 'Must be positive.' }]));
    expect(form.controls.lines.at(0).controls.quantity.errors).toEqual({ server: ['Must be positive.'] });
  });

  it('returns the messages that matched no control', () => {
    const form = orderForm();
    const unmatched = applyProblemToForm(
      form,
      problemWith([
        { pointer: '#/phone', detail: 'Phone is invalid.' },
        { pointer: '#/lines/5/quantity', detail: 'No such line.' },
        { detail: 'Orders are closed today.' },
      ]),
    );
    expect(unmatched).toEqual(['Phone is invalid.', 'No such line.', 'Orders are closed today.']);
  });

  it('keeps the control’s own errors and clears the server error on the next change', () => {
    const form = new FormGroup({
      email: new FormControl('x', { validators: [(control) => Validators.email(control)] }),
    });
    applyProblemToForm(form, problemWith({ email: ['Email is taken.'] }));
    expect(form.controls.email.errors).toEqual({ email: true, server: ['Email is taken.'] });

    form.controls.email.setValue('someone@example.com');
    expect(form.controls.email.errors).toBeNull();
  });

  it('honours a custom error key and can leave touched alone', () => {
    const form = orderForm();
    applyProblemToForm(form, problemWith({ email: ['Taken.'] }), { errorKey: 'api', markAsTouched: false });
    expect(form.controls.email.errors).toEqual({ api: ['Taken.'] });
    expect(form.controls.email.touched).toBe(false);
  });

  it('does nothing without a problem', () => {
    const form = orderForm();
    expect(applyProblemToForm(form, undefined)).toEqual([]);
    expect(form.valid).toBe(true);
  });
});
