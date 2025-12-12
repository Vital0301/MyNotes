import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { UsuarioRequest } from '../models/usuario.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-formulario',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule
  ],
  templateUrl: './formulario.component.html',
  styleUrl: './formulario.component.css'
})
export class FormularioComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$/;

  emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;

  passwordRules = {
    length: false,
    number: false,
    uppercase: false,
    special: false,
    confirm: false
  };

  emailRules = {
    confirm: false
  }

  form = new FormGroup({
    email : new FormControl('', [Validators.required, Validators.pattern(this.emailRegex)]), //campo 'email'
    senha : new FormControl('', [Validators.required, Validators.pattern(this.passwordRegex)]), //campo 'senha'
    verificaSenha : new FormControl('', [Validators.required, Validators.pattern(this.passwordRegex)]) //campo 'verificaSenha'
  });

  validatePassword() {
    const password = this.form.get('senha')?.value ?? '';
    const isValid = this.passwordRegex.test(password);

    this.passwordRules.length = password.length >= 8 && password.length <= 16;
    this.passwordRules.number = /[0-9]/.test(password) && /[a-zA-Z]/.test(password);
    this.passwordRules.uppercase = /[A-Z]/.test(password);
    this.passwordRules.special = /[^a-zA-Z0-9]/.test(password);

    return isValid;
  }

  validateEmail(){
    const email = this.form.get('email')?.value ?? '';
    const isValid = this.emailRegex.test(email);

    this.emailRules.confirm = isValid;

    return isValid;
  }

  validatePasswordConfirm(){
    const password = this.form.get('senha')?.value ?? '';
    const passwordConfirm = this.form.get('verificaSenha')?.value ?? '';

    this.passwordRules.confirm = password == passwordConfirm;
  }

  async onSubmit() {
    if (this.form.valid) {

      const request: UsuarioRequest = {
        email: this.form.get('email')?.value ?? '',
        senha: this.form.get('senha')?.value ?? ''
      };

      await this.authService.post(request);
      alert("Usuário cadastrado com sucesso.");
      this.router.navigate(['/login']);
    } else {
      alert("Formulário Inválido.");
    }
  }

  get isFormValid() {
    return this.form.valid;
  }
}
