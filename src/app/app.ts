import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TarjetaServidor } from './encabezado/tarjeta-servidor/tarjeta-servidor';
import { TarjetaTwitch } from './encabezado/tarjeta-twitch/tarjeta-twitch';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, TarjetaServidor, TarjetaTwitch],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
