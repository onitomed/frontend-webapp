import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Collection } from 'src/app/models/Collection';
import { CollectionService } from 'src/app/services/collection.service';

const STATUSES = ['booked', 'in_transit', 'digitizing', 'completed']
const STATUS_LABELS = ['Booked', 'In transit', 'Digitizing', 'Completed']

@Component({
    selector: 'app-orders',
    templateUrl: './orders.component.html',
    styleUrls: ['./orders.component.css'],
    standalone: false
})
export class OrdersComponent {
  @Input() orders: Collection[] = []
  @Input() heading = ''
  @Output() cancelled = new EventEmitter<Collection>()
  cancelling?: Collection
  cancelError = ''

  constructor(private collectionService: CollectionService) { }

  get sorted(): Collection[] {
    const completed = (order: Collection) => order.status == 'completed' ? 1 : 0
    return [...this.orders].sort((a, b) => completed(a) - completed(b) || b.createdAt.localeCompare(a.createdAt))
  }

  stepIndex(order: Collection): number {
    return STATUSES.indexOf(order.status)
  }

  status(order: Collection): string {
    return STATUS_LABELS[this.stepIndex(order)]
  }

  method(order: Collection): string {
    if (order.method == 'pickup') return 'Pickup in Delhi'
    return order.address.country?.toLowerCase() == 'india' ? 'Post' : 'Mail'
  }

  address(order: Collection): string {
    const { line1, line2, city, postcode, country } = order.address
    return [line1, line2, city, postcode, country].filter((part) => part).join(', ')
  }

  cancel() {
    const order = this.cancelling
    if (!order) {
      return
    }
    this.cancelError = ''
    this.collectionService.cancelCollection(order.id).subscribe({
      next: () => {
        this.cancelling = undefined
        this.cancelled.emit(order)
      },
      error: (e) => {
        this.cancelError = e.error?.message ?? 'Could not cancel this collection'
      }
    })
  }
}
