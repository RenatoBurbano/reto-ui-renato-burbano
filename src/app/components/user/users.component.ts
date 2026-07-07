import { AfterViewInit, ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { User } from '../../interfaces/app-interfaces.interface';
import { AppService } from '../../services/api-services.service';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { ItemsComponent } from '../item/items.component';

@Component({
  selector: 'app-users',
  imports: [
    MatTableModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatDialogModule,
    MatButtonModule,
  ],
  template: `
    <div class="users-container">
      <h2>Usuarios</h2>
      <div>
        <table mat-table [dataSource]="users" class="mat-elevation-z8">
          <ng-container matColumnDef="id">
            <th mat-header-cell *matHeaderCellDef>ID</th>
            <td mat-cell *matCellDef="let user">{{ user.id }}</td>
          </ng-container>

          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Nombre</th>
            <td mat-cell *matCellDef="let user">{{ user.name }}</td>
          </ng-container>

          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef>Email</th>
            <td mat-cell *matCellDef="let user">{{ user.email }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Ver Items</th>
            <td mat-cell *matCellDef="let row">
              <button mat-icon-button color="primary" (click)="checkItems(row)">
                <mat-icon>visibility</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
        </table>
      </div>
    </div>
  `,
  styles: [
    `
      .users-container {
        padding: 20px;
      }
      .loading-spinner {
        display: flex;
        justify-content: center;
        padding: 40px;
      }
      table {
        width: 100%;
      }
      .no-data {
        text-align: center;
        padding: 40px;
        color: #666;
      }
    `,
  ],
})
export class UsersComponent implements OnInit {
  users: User[] = [];
  displayedColumns: string[] = ['id', 'name', 'email', 'actions'];
  loading = true;

  constructor(
    private appService: AppService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog,
  ) {}
  ngOnInit(): void {}

  ngAfterContentInit() {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.appService.getUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar usuarios:', error);
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  checkItems(user: User) {
    const dialogRef = this.dialog.open(ItemsComponent, {
      height: '600px',
      width: '1000px',
      minWidth: '1000px',
      maxWidth: '90vw',
      data: { user: user },
    });

    dialogRef.afterClosed().subscribe((result) => {
      window.location.reload();
      this.cdr.detectChanges();
    });
  }
}
