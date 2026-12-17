import { Component, Input } from '@angular/core';
import { Collection } from 'src/app/models/Collection';

const STATUS_LABELS = {
  booked: 'Booked',
  in_transit: 'In transit',
  digitizing: 'Digitizing',
  completed: 'Completed'
}

@Component({
    selector: 'app-orders',
    templateUrl: './orders.component.html',
    styleUrls: ['./orders.component.css'],
    standalone: false
})
export class OrdersComponent {
  @Input() orders: Collection[] = []

  status(order: Collection): string {
    return STATUS_LABELS[order.status]
  }

  method(order: Collection): string {
    const method = order.method == 'pickup' ? 'Pickup' : 'Post'
    return order.returnService ? `${method} and return` : method
  }
}
