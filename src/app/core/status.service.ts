import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface ServerStatus {
  status: string;
  serverTime: string;
  twitchConfigured: boolean;
}

@Injectable({ providedIn: 'root' })
export class StatusService {
  private readonly http = inject(HttpClient);

  getStatus(): Observable<ServerStatus> {
    return this.http.get<ServerStatus>('/api/status');
  }
}
