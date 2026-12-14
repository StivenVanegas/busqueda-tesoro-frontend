import { Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { BusquedaApiService } from '../../core/busqueda-api.service';
import { leerError } from '../../core/errores';
import { CodigoError, Progreso } from '../../core/modelos';
import { SesionService } from '../../core/sesion.service';
import { formatearRestante, msHasta, relojPorSegundo } from '../../core/tiempo';

type Aviso = { tipo: 'exito' | 'info' | 'error'; mensaje: string };

/** Una palabra: letras del alfabeto latino, con tildes y ñ. Sin números, espacios ni símbolos. */
const SOLO_LETRAS = /^[\p{Script=Latin}\p{M}]+$/u;
const NO_LETRAS = /[^\p{Script=Latin}\p{M}]/gu;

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
    palabraClave: [
      '',
      [Validators.required, Validators.maxLength(100), Validators.pattern(SOLO_LETRAS)],
    ],
  });
  /** true un momento después de quitar algo que no era una letra */
  protected readonly soloLetrasAviso = signal(false);

  /** El último mensaje desbloqueado: la indicación que el jugador debe seguir ahora. */
  protected readonly pistaActual = computed(() => this.progreso()?.pistas.at(-1) ?? null);
  protected readonly anteriores = computed(
    () => this.progreso()?.pistas.slice(0, -1).reverse() ?? [],
  );
  protected readonly porcentaje = computed(() => {
    const p = this.progreso();
    return p && p.totalPistas > 0 ? Math.round((p.pistas.length / p.totalPistas) * 100) : 0;
  });

  private readonly ahora = relojPorSegundo();

  /** Tiempo que falta para que termine la penalización (0 si no hay). */
  private readonly restanteMs = computed(() =>
    msHasta(this.progreso()?.penalizadoHasta ?? null, this.ahora()),
  );
  protected readonly penalizado = computed(() => this.restanteMs() > 0);
  protected readonly restante = computed(() => formatearRestante(this.restanteMs()));

  /** Errores vigentes: al terminar la penalización vuelven a cero. */
  private readonly errores = computed(() => {
    const p = this.progreso();
    if (!p || (p.penalizadoHasta && !this.penalizado())) {
      return 0;
    }
    return p.errores;
  });
  protected readonly intentosRestantes = computed(() =>
    Math.max(0, (this.progreso()?.maxErrores ?? 0) - this.errores()),
  );
  /** Un bloque por intento: true si aún está disponible. */
  protected readonly bloquesIntentos = computed(() =>
    Array.from(
      { length: this.progreso()?.maxErrores ?? 0 },
      (_, i) => i < this.intentosRestantes(),
    ),
  );

  constructor() {
    // Cuando la cuenta regresiva llega a cero el formulario vuelve a aparecer
    let estabaPenalizado = false;
    effect(() => {
      const penalizado = this.penalizado();
      if (estabaPenalizado && !penalizado) {
        this.aviso.set({
          tipo: 'info',
          mensaje: 'Terminó tu penalización: ya puedes volver a escribir palabras clave.',
        });
      }
      estabaPenalizado = penalizado;
    });
  }

  ngOnInit(): void {
    this.cargarProgreso();
  }

  private cargarProgreso(): void {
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
        const codigo = this.manejarError(err);
        if (codigo === 'PALABRA_INCORRECTA' || codigo === 'JUGADOR_PENALIZADO') {
          // Actualiza el contador de intentos o muestra la penalización
          this.formulario.reset();
          this.cargarProgreso();
        }
      },
    });
  }

  /** Quita al escribir (o pegar) todo lo que no sea una letra. */
  protected filtrarLetras(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const limpio = input.value.replace(NO_LETRAS, '');
    if (limpio !== input.value) {
      this.formulario.controls.palabraClave.setValue(limpio);
      this.soloLetrasAviso.set(true);
    } else if (limpio) {
      this.soloLetrasAviso.set(false);
    }
  }

  protected cambiarJugador(): void {
    this.sesion.cerrar();
    this.router.navigateByUrl('/ingresar');
  }

  private manejarError(err: unknown): CodigoError | undefined {
    const error = leerError(err);
    if (error.codigo === 'JUGADOR_NO_REGISTRADO') {
      this.cambiarJugador();
    } else {
      this.aviso.set({ tipo: 'error', mensaje: error.mensaje });
    }
    return error.codigo;
  }
}
