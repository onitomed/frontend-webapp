import { Component, HostListener } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { TokenStorageService } from './services/token-storage.service';


@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css'],
    standalone: false
})
export class AppComponent {
  isLoggedIn = false;
  email?: string;

  // Where each opened page grew from, so going back shrinks it into the same place.
  private origins: string[][] = []
  private lastOrigin?: string[]

  constructor(private tokenStorageService: TokenStorageService, private router: Router) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.setOrigin(event.navigationTrigger == 'popstate')
      }
    })
  }

  @HostListener('document:pointerdown', ['$event'])
  @HostListener('document:keydown.enter', ['$event'])
  rememberOrigin(event: Event) {
    const target = (event.target as Element | null)?.closest('a, button')
    if (target) {
      const rect = target.getBoundingClientRect()
      this.lastOrigin = [`${rect.left + rect.width / 2}px`, `${rect.top + rect.height / 2}px`]
    }
  }

  private setOrigin(back: boolean) {
    const origin = back ? this.origins.pop() : this.lastOrigin
    if (!back) {
      this.origins.push(origin ?? ['50%', '50%'])
    }
    this.lastOrigin = undefined
    const root = document.documentElement
    root.classList.toggle('vt-back', back)
    root.style.setProperty('--vt-x', origin?.[0] ?? '50%')
    root.style.setProperty('--vt-y', origin?.[1] ?? '50%')
  }

  ngOnInit(): void {
    this.isLoggedIn = !!this.tokenStorageService.getToken();
    if(this.isLoggedIn) {
      const user = this.tokenStorageService.getUser();
      this.email = user.email;
    }
  }
  
  logout(): void {
    this.tokenStorageService.signOut();
    window.location.reload();
  }
  
}
