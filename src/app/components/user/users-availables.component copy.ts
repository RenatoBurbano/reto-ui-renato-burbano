import { ChangeDetectorRef, Component, Inject, OnInit, signal } from '@angular/core';
import { Item, User } from '../../interfaces/app-interfaces.interface';
import { AppService } from '../../services/api-services.service';
import { MatIconModule } from '@angular/material/icon';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-users-availables',
  imports: [
    MatIconModule,
    MatDialogModule,
    MatButtonModule,
    MatCheckboxModule,
    CommonModule,
    FormsModule,
  ],
  template: `
    <h2 mat-dialog-title>Usuarios Disponibles</h2>
    <mat-dialog-content>
      <div class="users-container">
        <div>
          <ul>
            @for (user of users; track user.id) {
              <li>
                <mat-checkbox [checked]="userSelected() === user" (change)="checkUser(user)">
                  {{ user.name }}
                </mat-checkbox>
              </li>
            }
          </ul>
        </div>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button
        mat-button
        [mat-dialog-close]="true"
        [disabled]="userSelected() == null"
        color="primary"
        (click)="updateItem()"
      >
        Seleccionar
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .users-container {
        padding: 20px;
      }
    `,
  ],
})
export class UsersAvailablesComponent implements OnInit {
  users: User[] = [];
  userSelected = signal<User | null>(null);

  constructor(
    private appService: AppService,
    private cdr: ChangeDetectorRef,
    public dialogRef: MatDialogRef<UsersAvailablesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { item: Item },
  ) {}

  ngOnInit(): void {
    this.loadAvailablesUsers();
  }

  loadAvailablesUsers(): void {
    this.appService.getAvailablesUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar usuarios:', error);
        this.cdr.detectChanges();
      },
    });
  }

  checkUser(user: User) {
    if (this.userSelected() === user) {
      this.userSelected.set(null);
    } else {
      this.userSelected.set(user);
    }
  }

  updateItem() {
    const itemRequest: Item = { ...this.data.item, userIdAssigned: this.userSelected()?.id };
    this.appService.updateItem(itemRequest).subscribe({
      next: (data) => {
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al actualizar el items:', error);
        this.cdr.detectChanges();
      },
    });
  }
}
