import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { BusquedaApiService } from '../../core/busqueda-api.service';
import { leerError } from '../../core/errores';
import { Progreso } from '../../core/modelos';
import { SesionService } from '../../core/sesion.service';

type Aviso = { tipo: 'exito' | 'info' | 'error'; mensaje: string };

@Component({
  selector: 'app-inicio',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './inicio.html',
  styleUrl: './inicio.scss',
})
export class Inicio implements OnInit {
  private readonly api = inject(BusquedaApiService);
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  protected readonly jugador = this.sesion.jugador;
  protected readonly progreso = signal<Progreso | null>(null);
  protected readonly enviando = signal(false);
  protected readonly aviso = signal<Aviso | null>(null);

  protected readonly formulario = inject(NonNullableFormBuilder).group({
    palabraClave: ['', [Validators.required, Validators.maxLength(100)]],
  });

  /** El último mensaje desbloqueado: la indicación que el jugador debe seguir ahora. */
  protected readonly pistaActual = computed(() => this.progreso()?.pistas.at(-1) ?? null);
  protected readonly anteriores = computed(
    () => this.progreso()?.pistas.slice(0, -1).reverse() ?? [],
  );
  protected readonly porcentaje = computed(() => {
    const p = this.progreso();
    return p && p.totalPistas > 0 ? Math.round((p.pistas.length / p.totalPistas) * 100) : 0;
  });

  ngOnInit(): void {
    const jugador = this.jugador();
    if (!jugador) {
      return;
    }
    this.api.progreso(jugador.uuid).subscribe({
      next: (progreso) => this.progreso.set(progreso),
      error: (err) => this.manejarError(err),
    });
  }

  protected enviar(): void {
    const palabraClave = this.formulario.getRawValue().palabraClave.trim();
    const jugador = this.jugador();
    if (!jugador || !palabraClave || this.enviando()) {
      return;
    }
    this.enviando.set(true);
    this.aviso.set(null);
    this.api.enviarPalabraClave(jugador.uuid, palabraClave).subscribe({
      next: (resultado) => {
        this.progreso.set(resultado.progreso);
        this.formulario.reset();
        this.enviando.set(false);
        this.aviso.set(
          resultado.nueva
            ? {
                tipo: 'exito',
                mensaje: `¡Correcto! Desbloqueaste la pista ${resultado.pista.orden}.`,
              }
            : {
                tipo: 'info',
                mensaje: 'Ya habías usado esa palabra clave. Aquí tienes su mensaje.',
              },
        );
      },
      error: (err) => {
        this.enviando.set(false);
        this.manejarError(err);
      },
    });
  }

  protected cambiarJugador(): void {
    this.sesion.cerrar();
    this.router.navigateByUrl('/ingresar');
  }

  private manejarError(err: unknown): void {
    const error = leerError(err);
    if (error.codigo === 'JUGADOR_NO_REGISTRADO') {
      this.cambiarJugador();
      return;
    }
    this.aviso.set({ tipo: 'error', mensaje: error.mensaje });
  }
}
