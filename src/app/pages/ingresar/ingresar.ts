import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { BusquedaApiService } from '../../core/busqueda-api.service';
import { leerError } from '../../core/errores';
import { SesionService } from '../../core/sesion.service';

@Component({
  selector: 'app-ingresar',
  imports: [ReactiveFormsModule],
  templateUrl: './ingresar.html',
  styleUrl: './ingresar.scss',
})
export class Ingresar {
  private readonly api = inject(BusquedaApiService);
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  protected readonly formulario = inject(NonNullableFormBuilder).group({
    nombre: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9_]{3,16}$/)]],
  });
  protected readonly cargando = signal(false);
  protected readonly error = signal<string | null>(null);

  protected ingresar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.cargando.set(true);
    this.error.set(null);
    this.api.registrar(this.formulario.getRawValue().nombre.trim()).subscribe({
      next: ({ uuid, nombre }) => {
        this.sesion.iniciar({ uuid, nombre });
        this.router.navigateByUrl('/');
      },
      error: (err) => {
        this.error.set(leerError(err).mensaje);
        this.cargando.set(false);
      },
    });
  }
}
