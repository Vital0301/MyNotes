import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { NotasService } from '../services/notas.service';
import { Nota, NotaRequest } from '../models/notas.model';
import { Subscription } from 'rxjs';

@Component({
  standalone: true,
  selector: 'app-lista-notas',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './lista-notas.component.html',
  styleUrls: ['./lista-notas.component.css']
})
export class ListaNotasComponent implements OnInit, OnDestroy {
  private notasService = inject(NotasService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  loading = false;
  creating = false;
  error: string | null = null;
  notas: Nota[] = [];
  notasFiltradas: Nota[] = [];

  buscaId: number | null = null;

  form = this.fb.group({
    titulo: ['', [Validators.required, Validators.minLength(1)]],
    conteudo: [''],
    favorita: [false]
  });

  private subs: Subscription[] = [];

  ngOnInit(): void {
    this.carregarNotas();
  }

  carregarNotas() {
    this.loading = true;
    this.error = null;

    const s = this.notasService.getAll().subscribe({
      next: (data) => {
        this.notas = data ?? [];
        this.notasFiltradas = [...this.notas];
      },
      error: (err) => {
        console.error(err);
        this.error = 'Erro ao carregar notas';
      },
      complete: () => {
        this.loading = false;
      }
    });

    this.subs.push(s);
  }

  abrirEdicao(id?: number) {
    if (!id) return;
    this.router.navigate(['/editar-nota', id]);
  }

  criarNota() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.creating = true;
    const payload: NotaRequest = {
      titulo: this.form.value.titulo!,
      conteudo: this.form.value.conteudo ?? '',
      favorita: !!this.form.value.favorita
    };

    const s = this.notasService.create(payload).subscribe({
      next: () => {
        this.form.reset({ titulo: '', conteudo: '', favorita: false });
        this.carregarNotas();
      },
      error: (err) => {
        console.error(err);
        alert('Erro ao criar nota: ' + (err?.message ?? ''));
      },
      complete: () => {
        this.creating = false;
      }
    });
    this.subs.push(s);
  }

  deletarNota(id?: number, titulo?: string) {
    if (!id) return;
    if (!confirm(`Deseja excluir a nota "${titulo ?? ''}"?`)) return;

    const s = this.notasService.delete(id).subscribe({
      next: () => {
        this.notas = this.notas.filter(n => n.id !== id);
        this.filtrarPorId();
      },
      error: (err) => {
        console.error(err);
        alert('Erro ao excluir: ' + (err?.message ?? ''));
      }
    });
    this.subs.push(s);
  }

  trecho(conteudo?: string, tamanho = 140) {
    if (!conteudo) return '';
    return conteudo.length > tamanho ? conteudo.slice(0, tamanho) + '…' : conteudo;
  }

  filtrarPorId() {
    if (this.buscaId === null || this.buscaId === undefined || this.buscaId === 0) {
      this.notasFiltradas = [...this.notas];
      this.error = null;
      return;
    }

    const idNum = Number(this.buscaId);
    if (isNaN(idNum)) {
      this.notasFiltradas = [...this.notas];
      this.error = null;
      return;
    }

    this.loading = true;
    this.error = null;

    const s = this.notasService.getById(idNum).subscribe({
      next: (nota) => {
        this.notasFiltradas = nota ? [nota] : [];
      },
      error: (err) => {
        console.error(err);
        if (err?.status === 404) {
          this.notasFiltradas = [];
          this.error = null;
        } else {
          this.notasFiltradas = [];
          this.error = 'Erro ao buscar nota por ID';
        }
      },
      complete: () => {
        this.loading = false;
      }
    });

    this.subs.push(s);
  }

  limparBusca() {
    this.buscaId = null;
    this.notasFiltradas = [...this.notas];
    this.error = null;
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }
}
