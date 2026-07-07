import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  Inject,
  inject,
  OnInit,
  Optional,
} from '@angular/core';
import { Item, User } from '../../interfaces/app-interfaces.interface';
import { AppService } from '../../services/api-services.service';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule, DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { UsersComponent } from '../user/users.component';
import { UsersAvailablesComponent } from '../user/users-availables.component copy';
import { AddItemComponent } from './add-item.component';

@Component({
  selector: 'app-items',
  imports: [
    MatTableModule,
    MatCardModule,
    MatProgressSpinnerModule,
    DatePipe,
    CommonModule,
    MatIconModule,
    MatDialogModule,
  ],
  template: `
    <div class="items-container">
      <div class="header">
        <h2>Items</h2>
        <div class="warning">
          <mat-icon [ngStyle]="{ color: '#ffcc00' }">warning</mat-icon>
          <span>Items Pendientes requieren completarse</span>
        </div>
      </div>
      <div>
        <table mat-table [dataSource]="items" class="mat-elevation-z8">
          <ng-container matColumnDef="id">
            <th mat-header-cell *matHeaderCellDef>ID</th>
            <td mat-cell *matCellDef="let item">{{ item.id }}</td>
          </ng-container>

          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Nombre</th>
            <td mat-cell *matCellDef="let item">{{ item.name }}</td>
          </ng-container>

          <ng-container matColumnDef="description">
            <th mat-header-cell *matHeaderCellDef>Descripción</th>
            <td mat-cell *matCellDef="let item">{{ item.description }}</td>
          </ng-container>

          <ng-container matColumnDef="endDate">
            <th mat-header-cell *matHeaderCellDef>Fecha de entrega</th>
            <td mat-cell *matCellDef="let item">
              {{ item.endDate | date: 'dd/MM/yyyy HH:mm' }}
            </td>
          </ng-container>

          <ng-container matColumnDef="priority">
            <th mat-header-cell *matHeaderCellDef>Prioridad</th>
            <td
              mat-cell
              *matCellDef="let item"
              [ngStyle]="{
                color: item.priority === 'Alta' ? 'red' : 'inherit',
              }"
            >
              {{ item.priority }}
            </td>
          </ng-container>

          <ng-container matColumnDef="state">
            <th mat-header-cell *matHeaderCellDef>Estatus</th>
            <td
              mat-cell
              *matCellDef="let item"
              [ngStyle]="{
                color:
                  item.state === 'PENDIENTE'
                    ? 'orange'
                    : item.state === 'COMPLETO'
                      ? 'green'
                      : 'inherit',
              }"
            >
              {{ item.state }}
            </td>
          </ng-container>

          <ng-container matColumnDef="userIdAssigned">
            <th mat-header-cell *matHeaderCellDef>Id de Usuario Asignado</th>
            <td mat-cell *matCellDef="let item">{{ item.userIdAssigned }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Asignar Item Manual/Auto</th>
            <td mat-cell *matCellDef="let item">
              @if (item.state == 'PENDIENTE' && item.userIdAssigned == null) {
                <button mat-icon-button color="primary" (click)="openAvailableUsers(item)">
                  <mat-icon>pan_tool</mat-icon>
                </button>
                <button mat-icon-button color="primary" (click)="setAvailableUser(item)">
                  <mat-icon>settings_suggest</mat-icon>
                </button>
              }
            </td>
          </ng-container>

          <ng-container matColumnDef="complete">
            <th mat-header-cell *matHeaderCellDef>Completar Item</th>
            <td mat-cell *matCellDef="let item">
              @if (item.state == 'PENDIENTE' && item.userIdAssigned != null) {
                <button mat-icon-button (click)="setAsCompleted(item)">
                  <mat-icon [ngStyle]="{ color: '#099f13' }">done</mat-icon>
                </button>
              }
            </td>
          </ng-container>

          <ng-container matColumnDef="urgent">
            <th mat-header-cell *matHeaderCellDef></th>
            <td mat-cell *matCellDef="let item">
              @if (isWithinThreeDays(item) == true) {
                <mat-icon [ngStyle]="{ color: '#ffcc00' }">warning</mat-icon>
              }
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
      .items-container {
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
      .header {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .warning {
          display: flex;
          align-items: center;
        }
      }
    `,
  ],
  standalone: true,
})
export class ItemsComponent implements OnInit {
  items: Item[] = [];
  displayedColumns: string[] = [
    'id',
    'name',
    'description',
    'endDate',
    'priority',
    'state',
    'userIdAssigned',
    'actions',
    'complete',
    'urgent',
  ];

  constructor(
    private appService: AppService,
    private cdr: ChangeDetectorRef,
    @Optional() public dialogRef: MatDialogRef<ItemsComponent>,
    @Optional() @Inject(MAT_DIALOG_DATA) public data: { user: User },
    private dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.checkData();
  }

  checkData() {
    if (this.data) {
      this.loadItemsByUser();
    } else {
      this.loadItems();
    }
  }

  loadItems(): void {
    this.appService.getItems().subscribe({
      next: (data) => {
        this.items = data;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar items:', error);
        this.cdr.detectChanges();
      },
    });
  }

  loadItemsByUser(): void {
    this.appService.getItemsByUser(this.data.user).subscribe({
      next: (data) => {
        this.items = data;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar items:', error);
        this.cdr.detectChanges();
      },
    });
  }

  openAvailableUsers(item: Item) {
    const dialogRef = this.dialog.open(UsersAvailablesComponent, {
      height: '400px',
      width: '300px',
      minWidth: '300px',
      data: { item: item },
    });

    dialogRef.afterClosed().subscribe((result) => {
      this.checkData();
      this.cdr.detectChanges();
    });
  }

  addItem() {
    const dialogRef = this.dialog.open(AddItemComponent, {
      height: '350px',
      width: '400px',
      minWidth: '400px',
    });

    dialogRef.afterClosed().subscribe((result) => {
      this.checkData();
      this.cdr.detectChanges();
    });
  }

  setAvailableUser(item: Item) {
    this.appService.setAvailableUser(item).subscribe({
      next: (data) => {
        this.checkData();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al actualizar el items:', error);
        this.cdr.detectChanges();
      },
    });
  }

  setAsCompleted(item: Item) {
    const itemRequest: Item = { ...item, state: 'COMPLETO' };
    this.appService.updateItem(itemRequest).subscribe({
      next: (data) => {
        this.checkData();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al actualizar el items:', error);
        this.cdr.detectChanges();
      },
    });
  }

  isWithinThreeDays(item: Item): boolean {
    if (item.state == 'PENDIENTE') {
      const todayDate = new Date();
      const dateObject = new Date(item.endDate);

      todayDate.setHours(0, 0, 0, 0);
      dateObject.setHours(0, 0, 0, 0);

      const diffTime = Math.abs(todayDate.getTime() - dateObject.getTime());

      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      return diffDays <= 3;
    } else {
      return false;
    }
  }
}
