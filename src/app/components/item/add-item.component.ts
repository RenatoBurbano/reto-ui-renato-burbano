import { ChangeDetectorRef, Component, Inject, OnInit, Optional } from '@angular/core';
import { Item } from '../../interfaces/app-interfaces.interface';
import { AppService } from '../../services/api-services.service';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-add-item',
  imports: [CommonModule, MatIconModule, MatDialogModule, FormsModule],
  template: `
    <h2 mat-dialog-title>Crear Nuevo Item</h2>
    <mat-dialog-content>
      <form #itemForm="ngForm" (ngSubmit)="addItem()">
        <!-- Campo: Name -->
        <div class="mb-3">
          <label for="name" class="form-label fw-bold"> <i class="bi bi-tag"></i> Nombre * </label>
          <input
            type="text"
            class="form-control"
            id="name"
            name="name"
            [(ngModel)]="newItem.name"
            placeholder="Ingrese el nombre del item"
            required
          />
          <div class="form-text">Ingrese un nombre descriptivo para el item.</div>
        </div>

        <!-- Campo: Description -->
        <div class="mb-3">
          <label for="description" class="form-label fw-bold">
            <i class="bi bi-card-text"></i> Descripción
          </label>
          <textarea
            class="form-control"
            id="description"
            name="description"
            [(ngModel)]="newItem.description"
            rows="3"
            placeholder="Ingrese una descripción detallada"
          ></textarea>
          <div class="form-text">Descripción opcional del item.</div>
        </div>

        <!-- Campo: End Date -->
        <div class="mb-3">
          <label for="endDate" class="form-label fw-bold">
            <i class="bi bi-calendar-event"></i> Fecha de Finalización
          </label>
          <input
            type="datetime-local"
            class="form-control"
            id="endDate"
            name="endDate"
            [(ngModel)]="newItem.endDate"
          />
          <div class="form-text">Seleccione la fecha y hora de finalización.</div>
        </div>

        <!-- Campo: Priority -->
        <div class="mb-4">
          <label class="form-label fw-bold">
            <i class="bi bi-exclamation-triangle"></i> Prioridad
          </label>
          <div class="d-flex gap-4">
            <div class="form-check">
              <input
                class="form-check-input"
                type="radio"
                id="priorityAlta"
                name="priority"
                value="Alta"
                [(ngModel)]="newItem.priority"
              />
              <label class="form-check-label text-danger" for="priorityAlta"> 🔴 Alta </label>
            </div>
            <div class="form-check">
              <input
                class="form-check-input"
                type="radio"
                id="priorityBaja"
                name="priority"
                value="Baja"
                [(ngModel)]="newItem.priority"
              />
              <label class="form-check-label text-success" for="priorityBaja"> 🟢 Baja </label>
            </div>
          </div>
        </div>

        <div class="d-flex gap-2 justify-content-end"></div>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button type="submit" color="primary" [mat-dialog-close]="true" [disabled]="!itemForm.valid">
        <i class="bi bi-check-circle"></i> Crear Item
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .card {
        border: none;
        border-radius: 12px;
        margin-bottom: 2rem;
      }

      .card-header {
        border-radius: 12px 12px 0 0;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
      }

      .form-control:focus {
        border-color: #667eea;
        box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
      }

      .form-check-input:checked {
        background-color: #667eea;
        border-color: #667eea;
      }

      .btn-primary {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border: none;
        transition: transform 0.2s;
      }

      .btn-primary:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
      }

      .btn-primary:disabled {
        opacity: 0.6;
        cursor: not-allowed;
        transform: none;
      }

      .btn-secondary:hover {
        transform: translateY(-2px);
      }

      .form-text {
        font-size: 0.8rem;
        color: #6c757d;
      }

      i {
        margin-right: 6px;
      }
    `,
  ],
  standalone: true,
})
export class AddItemComponent implements OnInit {
  newItem!: Item;

  constructor(
    private appService: AppService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.setDefaultDate();
  }

  setDefaultDate(): void {
    this.newItem.endDate = new Date();
  }

  addItem(): void {
    debugger;
    this.appService.addItem(this.newItem).subscribe({
      next: (data) => {
        this.newItem = data;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al agregar el item:', error);
        this.cdr.detectChanges();
      },
    });
  }
}
