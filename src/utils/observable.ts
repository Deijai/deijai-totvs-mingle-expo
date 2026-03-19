import { Observable, from } from 'rxjs';

export class MingleObservable<T> extends Observable<T> {}

export const fromPromise = <T>(factory: () => Promise<T>) => from(factory());
