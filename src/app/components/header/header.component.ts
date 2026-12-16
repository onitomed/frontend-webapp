import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { TokenStorageService } from 'src/app/services/token-storage.service';
import { ProfileCacheService } from 'src/app/services/profile-cache.service';


@Component({
    selector: 'app-header',
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.css'],
    standalone: false
})
export class HeaderComponent implements OnInit {
  isLoggedIn = false
  isHome = false
  initials = ''

  constructor(private router: Router, private tokenStorage: TokenStorageService, private profileCache: ProfileCacheService) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.isHome = event.urlAfterRedirects.startsWith('/home')
      }
    });
  }

  ngOnInit(): void {
    this.isLoggedIn = !!this.tokenStorage.getToken()
    if (this.isLoggedIn) {
      this.profileCache.getUser().subscribe((user) => {
        this.initials = user.name.split(' ').map((word) => word.charAt(0)).join('').slice(0, 2).toUpperCase()
      })
    }
  }

}
