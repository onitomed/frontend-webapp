import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { HttpEventType } from '@angular/common/http';
import { FileuploadService } from 'src/app/services/fileupload.service';
import { forkJoin } from 'rxjs';
import { ProfileCacheService } from 'src/app/services/profile-cache.service';
import { SelectpatientService } from 'src/app/services/selectpatient.service';

interface Upload {
  file: File,
  status: 'waiting' | 'uploading' | 'done' | 'failed',
  progress: number
}

@Component({
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.css'],
    standalone: false
})
export class HomeComponent implements OnInit {
  patientName = ''
  isDragging = false
  uploads: Upload[] = []

  constructor(private profileCache: ProfileCacheService, private fileUploadService: FileuploadService, private selectpatientService: SelectpatientService, private titleService: Title) {
    this.titleService.setTitle("Add Reports - ONITO");
  }

  ngOnInit(): void {
    this.loadPatient()
    this.selectpatientService.getUpdate().subscribe(() => {
      this.uploads = []
      this.loadPatient()
    })
  }

  loadPatient() {
    forkJoin([this.profileCache.getUser(), this.profileCache.getPatients()]).subscribe(([user, patients]) => {
      this.patientName = patients.find((patient) => patient.id == user.patientId)?.name ?? ''
    })
  }

  handleFileInput(event: Event) {
    const target = event.target as HTMLInputElement;
    this.addFiles(target.files)
    target.value = ''
  }

  onDragOver(event: DragEvent) {
    event.preventDefault()
    this.isDragging = true
  }

  onDrop(event: DragEvent) {
    event.preventDefault()
    this.isDragging = false
    this.addFiles(event.dataTransfer?.files ?? null)
  }

  get current(): Upload | undefined {
    return this.uploads.find((upload) => upload.status === 'uploading')
  }

  get currentNumber(): number {
    return this.current ? this.uploads.indexOf(this.current) + 1 : 0
  }

  addFiles(files: FileList | null) {
    if (!files) {
      return
    }
    Array.from(files)
      .filter((file) => file.type === 'application/pdf')
      .forEach((file) => this.uploads.push({ file: file, status: 'waiting', progress: 0 }))
    if (!this.uploads.some((upload) => upload.status === 'uploading')) {
      this.uploadNext()
    }
  }

  // Reports are merged into one record on the server, so files go up one at a time.
  uploadNext() {
    const upload = this.uploads.find((upload) => upload.status === 'waiting')
    if (!upload) {
      return
    }
    upload.status = 'uploading'
    this.fileUploadService.uploadFile(upload.file).subscribe({
      next: (event) => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          upload.progress = Math.round(100 * event.loaded / event.total)
        }
        if (event.type === HttpEventType.Response) {
          upload.status = 'done'
          this.uploadNext()
        }
      },
      error: () => {
        upload.status = 'failed'
        this.uploadNext()
      }
    })
  }

}
