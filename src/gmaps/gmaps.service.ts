import { Observable } from 'rxjs';
import { ConstantService } from '../constants/constant.service';
import { HttpService } from '../http/http.service';
import { SessionService } from '../session/session.service';

export class GmapsService {
  private http = new HttpService();
  private session = SessionService.getInstance();
  private constants = new ConstantService();

  gateway(endpoint = ''): Observable<any> {
    return this.http.get(`${this.constants.routes.gmaps}/${this.session.set}/${endpoint}`);
  }

  requestGMaps(url: string): Observable<any> {
    return this.http.get(url, { headers: { Authorization: `Bearer ${this.session.token}` } });
  }
}
