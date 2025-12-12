import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { NotasService } from '../services/notas.service';
import { Nota, NotaRequest } from '../models/notas.model';
import { Subscription } from 'rxjs';

@Component({
  standalone: true,
  selector: 'app-editar-nota',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './editar-nota.component.html',
  styleUrls: ['./editar-nota.component.css']
})
export class EditarNotaComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private notasService = inject(NotasService);

  form = this.fb.group({
    titulo: ['', [Validators.required, Validators.minLength(1)]],
    conteudo: [''],
    favorita: [false]
  });

  loading = false;
  saving = false;
  error: string | null = null;
  notaId?: number;
  private subs: Subscription[] = [];

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.router.navigate(['/lista-notas']);
      return;
    }

    const idNum = Number(idParam);
    if (isNaN(idNum)) {
      this.router.navigate(['/lista-notas']);
      return;
    }

    this.notaId = idNum;
    this.loadNota(idNum);
  }

  private loadNota(id: number) {
    this.loading = true;
    this.error = null;

    const s = this.notasService.getById(id).subscribe({
      next: (nota: Nota) => {
        this.form.patchValue({
          titulo: nota.titulo ?? '',
          conteudo: nota.conteudo ?? '',
          favorita: !!nota.favorita
        });
      },
      error: (err) => {
        console.error(err);
        if (err?.status === 404) {
          this.error = `Nenhuma anotação encontrada com o ID ${id}.`;
        } else {
          this.error = 'Erro ao carregar anotação.';
        }
      },
      complete: () => {
        this.loading = false;
      }
    });

    this.subs.push(s);
  }

  salvar() {
    if (!this.notaId) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.error = null;

    const payload: NotaRequest = {
      titulo: this.form.value.titulo!,
      conteudo: this.form.value.conteudo ?? '',
      favorita: !!this.form.value.favorita
    };

    const s = this.notasService.update(this.notaId, payload).subscribe({
      next: () => {
        this.router.navigate(['/lista-notas']);
      },
      error: (err) => {
        console.error(err);
        this.error = err?.error?.message ?? 'Erro ao salvar anotação.';
        alert(this.error);
      },
      complete: () => {
        this.saving = false;
      }
    });

    this.subs.push(s);
  }

  cancelar() {
    this.router.navigate(['/lista-notas']);
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }
}
