import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NotasService } from '../services/notas.service';
import { NotaRequest } from '../models/notas.model';

@Component({
  selector: 'app-criar-nota',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule
  ],
  templateUrl: './criar-nota.component.html',
  styleUrls: ['./criar-nota.component.css']
})
export class CriarNotaComponent {
  private notasService = inject(NotasService);
  private router = inject(Router);

  carregando = false;

  form = new FormGroup({
    titulo: new FormControl('', [Validators.required, Validators.maxLength(200)]),
    conteudo: new FormControl('', [Validators.required]),
    favorita: new FormControl(false)
  });

  get titulo() { return this.form.get('titulo'); }
  get conteudo() { return this.form.get('conteudo'); }
  get favorita() { return this.form.get('favorita'); }

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      alert('Preencha corretamente o formulário.');
      return;
    }

    const request: NotaRequest = {
      titulo: String(this.titulo?.value ?? '').trim(),
      conteudo: String(this.conteudo?.value ?? '').trim(),
      favorita: !!this.favorita?.value
    };

    this.carregando = true;

    this.notasService.create(request).subscribe({
      next: (res) => {
        this.carregando = false;
        alert('Nota criada com sucesso.');
        this.router.navigate(['/lista-notas']).catch(err => console.error('Erro ao navegar:', err));
      },
      error: (err) => {
        this.carregando = false;
        console.error('Erro ao criar nota:', err);
        const msg = err?.error?.message ?? err?.message ?? 'Erro ao criar nota.';
        alert('Erro ao criar nota: ' + msg);
      }
    });
  }
}
