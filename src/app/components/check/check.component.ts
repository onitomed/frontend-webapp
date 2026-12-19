import { Component } from '@angular/core';

@Component({
    selector: 'app-check',
    template: `<span class="icon saved" role="img" aria-label="Saved">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5l5 5 10-11" /></svg>
        <svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" /></svg>
    </span>`,
    styleUrls: ['./check.component.css'],
    standalone: false
})
export class CheckComponent { }
