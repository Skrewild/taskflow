import type { HttpClient } from '../http/HttpClient';
import type { StorageService } from '../storage/StorageService';
import type { MockControls } from '../mock-api/mockHttpClient';

export interface CoreServices {
  http: HttpClient;
  storage: StorageService;
  mock?: MockControls;
}
