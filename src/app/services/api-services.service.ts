import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Item, User } from '../interfaces/app-interfaces.interface';

@Injectable({
  providedIn: 'root',
})
export class AppService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7001/';

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl + 'users/api/users');
  }

  getAvailablesUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl + 'users/api/users/availableUsers');
  }

  setAvailableUser(item: Item): Observable<User> {
    return this.http.post<User>(this.apiUrl + 'users/api/users/setAvailableUser', item);
  }

  getItems(): Observable<Item[]> {
    return this.http.get<Item[]>(this.apiUrl + 'items/api/items');
  }

  getItemsByUser(user: User): Observable<Item[]> {
    return this.http.get<Item[]>(this.apiUrl + 'items/api/items/user/' + user.id);
  }

  addItem(item: Item): Observable<Item> {
    return this.http.post<Item>(this.apiUrl + 'items/api/items', item);
  }

  updateItem(item: Item): Observable<Item> {
    return this.http.put<Item>(this.apiUrl + 'items/api/items/' + item.id, item);
  }
}
