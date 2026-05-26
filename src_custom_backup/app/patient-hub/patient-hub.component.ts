import { ChangeDetectionStrategy, Component, HostListener, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AvatarModule,
  BadgeModule,
  ButtonModule,
  CardModule,
  DialogModule,
  DividerModule,
  DrawerModule,
  InputTextareaModule,
  InputTextModule,
  MenuModule,
  MessageModule,
  OverlayPanelModule,
  PanelModule,
  ProgressBarModule,
  SidebarModule,
  TableModule,
  TagModule,
  ToastModule,
  TooltipModule,
} from 'primeng';
import { ConfirmationService, MessageService, PrimeIcons } from 'primeng/api';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

interface QuickAction {
  label: string;
  icon: string;
  variant: 'primary' | 'secondary' | 'danger';
  shortcut?: string;
  disabled?: boolean;
  disabledReason?: string;
}

@Component({
  selector: 'app-patient-hub',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    TooltipModule,
    SidebarModule,
    DrawerModule,
    DialogModule,
    OverlayPanelModule,
    ToastModule,
    MessageModule,
    CardModule,
    PanelModule,
    TableModule,
    ProgressBarModule,
    InputTextModule,
    InputTextareaModule,
    ReactiveFormsModule,
    AvatarModule,
    TagModule,
    BadgeModule,
    DividerModule,
    MenuModule,
  ],
  templateUrl: './patient-hub.component.html',
  styleUrl: './patient-hub.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [MessageService, ConfirmationService],
})
export class PatientHubComponent {
  private readonly messageService = inject(MessageService);
  private readonly fb = inject(FormBuilder);

  readonly activeNav = signal<'dashboard' | 'labs' | 'notes' | 'billing'>('dashboard');
  readonly showCommandBar = signal(false);
  readonly showDrawer = signal(false);
  readonly showCriticalAlert = signal(false);
  readonly showKeyboardHints = signal(false);
  readonly showStaleData = signal(false);
  readonly lastSaved = signal('10:45 AM');
  readonly isOrderingLabs = signal(false);

  readonly chiefComplaint = this.fb.control('', { validators: [Validators.required] });
  readonly bp = this.fb.control('', {
    validators: [this.validateBloodPressure.bind(this)],
  });
  readonly prescriptionDose = this.fb.control('', {
    validators: [this.validateDose.bind(this)],
  });
  readonly quickActions: QuickAction[] = [
    { label: 'Add Note', icon: PrimeIcons.PLUS, variant: 'primary' },
    { label: 'Order Labs', icon: PrimeIcons.FLASK, variant: 'secondary', shortcut: 'Alt+L' },
    { label: 'Prescribe', icon: PrimeIcons.PILLS, variant: 'secondary', shortcut: 'Alt+P' },
    { label: 'Print Label', icon: PrimeIcons.PRINT, variant: 'secondary' },
    { label: 'eForms', icon: PrimeIcons.FILE_EDIT, variant: 'secondary' },
    { label: 'Billing', icon: PrimeIcons.DOLLAR, variant: 'secondary' },
    {
      label: 'Override Warning',
      icon: PrimeIcons.EXCLAMATION_TRIANGLE,
      variant: 'danger',
      disabled: true,
      disabledReason: 'Override requires pharmacist sign-off.',
    },
  ];

  readonly medications = [
    { name: 'Metformin', dose: '500 mg', frequency: 'Twice daily' },
    { name: 'Lisinopril', dose: '10 mg', frequency: 'Once daily' },
    { name: 'Atorvastatin', dose: '20 mg', frequency: 'Once daily' },
  ];

  readonly labs = [
    { name: 'HbA1c', value: '8.2 %', trend: '▲', severity: 'high' },
    { name: 'Glucose (fasting)', value: '142 mg/dL', trend: '–', severity: 'medium' },
    { name: 'LDL Cholesterol', value: '98 mg/dL', trend: '✓', severity: 'good' },
    { name: 'eGFR', value: '85 mL/min', trend: '–', severity: 'medium' },
  ];

  readonly problems = [
    { title: 'Type 2 Diabetes Mellitus', meta: 'Onset: Jan 2020 • Uncontrolled' },
    { title: 'Hypertension', meta: 'Onset: Mar 2018 • Controlled' },
    { title: 'Hyperlipidemia', meta: 'Onset: Jun 2019 • Controlled' },
  ];

  readonly allergies = [
    { name: 'Penicillin', severity: 'critical', details: 'Anaphylaxis' },
    { name: 'Sulfa drugs', severity: 'warning', details: 'Rash' },
  ];

  @HostListener('window:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Alt') this.showKeyboardHints.set(true);
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.showCommandBar.set(true);
    }
    if (event.altKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      this.saveDraft();
    }
    if (event.altKey && event.key.toLowerCase() === 'p') {
      event.preventDefault();
      this.toggleDrawer();
    }
  }

  @HostListener('window:keyup', ['$event'])
  handleKeyUp(event: KeyboardEvent) {
    if (event.key === 'Alt') this.showKeyboardHints.set(false);
  }

  toggleDrawer() {
    this.showDrawer.update((current) => !current);
  }

  openCriticalAlert() {
    this.showCriticalAlert.set(true);
  }

  dismissCriticalAlert() {
    this.showCriticalAlert.set(false);
  }

  startLabOrder() {
    this.isOrderingLabs.set(true);
    setTimeout(() => {
      this.isOrderingLabs.set(false);
      this.messageService.add({
        severity: 'success',
        summary: 'Lab ordered',
        detail: 'Lab order submitted successfully.',
      });
    }, 1500);
  }

  saveDraft() {
    this.lastSaved.set(
      new Date().toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
      }),
    );
    this.messageService.add({ severity: 'success', summary: 'Saved', detail: 'Changes saved.' });
  }

  markStaleData() {
    this.showStaleData.set(true);
  }

  refreshData() {
    this.showStaleData.set(false);
    this.messageService.add({
      severity: 'info',
      summary: 'Refreshed',
      detail: 'Latest patient data loaded.',
    });
  }

  private validateBloodPressure(control: { value: string }) {
    if (!control.value) return { required: true };
    const match = /^(\d{2,3})\/(\d{2,3})$/.exec(control.value);
    if (!match) return { format: true };
    const [systolic, diastolic] = match.slice(1).map(Number);
    if (systolic < 70 || systolic > 250 || diastolic < 40 || diastolic > 150) return { range: true };
    return null;
  }

  private validateDose(control: { value: string }) {
    const value = Number(control.value);
    if (Number.isNaN(value)) return { numeric: true };
    if (value <= 0 || value > 2000) return { range: true };
    return null;
  }
}
