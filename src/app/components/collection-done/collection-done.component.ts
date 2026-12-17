import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Collection } from 'src/app/models/Collection';

@Component({
    selector: 'app-collection-done',
    templateUrl: './collection-done.component.html',
    styleUrls: ['./collection-done.component.css'],
    standalone: false
})
export class CollectionDoneComponent {
  @Input() booking!: Collection
  @Input() updated = false
  @Output() cancelled = new EventEmitter<Collection>()
}
