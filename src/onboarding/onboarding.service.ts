import { Observable } from 'rxjs';
import { ConstantService } from '../constants/constant.service';
import { HttpService } from '../http/http.service';

export class OnboardingService {
  private http = new HttpService();
  private constants = new ConstantService();

  createAlias(onboardingData: Record<string, any>): Observable<any> {
    return this.http.post(`${this.constants.routes.onboarding}/alias`, onboardingData, {
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
