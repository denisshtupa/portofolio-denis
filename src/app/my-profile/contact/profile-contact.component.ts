import { Component } from '@angular/core';
import { NgForm } from '@angular/forms';

interface FormSubmitResponse {
  success: string | boolean;
  message?: string;
}

@Component({
    selector: 'profile-contact',
    templateUrl: './profile-contact.component.html'
})
export class ProfileContactComponent {
  name = '';
  subject = '';
  email = '';
  message = '';
  sending = false;
  sent = false;
  infoMessage = '';
  errorMessage = '';

  private readonly contactEmail = 'denis.shtupa@gmail.com';
  private readonly formEndpoint = `https://formsubmit.co/ajax/${this.contactEmail}`;
  private readonly requestTimeoutMs = 8000;

  async onSubmit(form: NgForm): Promise<void> {
    if (form.invalid || this.sending) {
      return;
    }

    this.sending = true;
    this.sent = false;
    this.infoMessage = '';
    this.errorMessage = '';

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), this.requestTimeoutMs);

    try {
      const response = await fetch(this.formEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          name: this.name,
          subject: this.subject,
          email: this.email,
          message: this.message,
          _replyto: this.email,
          _subject: this.subject || 'New message from portfolio',
          _template: 'table',
          _captcha: false
        }),
        signal: controller.signal
      });

      const result: FormSubmitResponse = await response.json();
      const sentSuccessfully = result.success === true || result.success === 'true';

      if (sentSuccessfully) {
        this.sent = true;
        form.resetForm();
        return;
      }

      this.openMailClient();
      if (result.message && /activat/i.test(result.message)) {
        this.infoMessage = `Opening your email app to send the message. Site owner: open ${this.contactEmail} and click FormSubmit's "Activate Form" link so the website can send mail directly next time.`;
        return;
      }

      this.infoMessage = result.message || 'Opening your email app to send the message.';
    } catch {
      this.openMailClient();
      this.infoMessage = 'Opening your email app to send the message.';
    } finally {
      window.clearTimeout(timeoutId);
      this.sending = false;
    }
  }

  private openMailClient(): void {
    const body = `Name: ${this.name}\nEmail: ${this.email}\n\n${this.message}`;
    window.location.href = `mailto:${this.contactEmail}?subject=${encodeURIComponent(this.subject)}&body=${encodeURIComponent(body)}`;
  }
}
