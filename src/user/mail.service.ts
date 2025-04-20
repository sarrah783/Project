import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { UserService } from './user.service';


@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(private userService: UserService) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'lawapp34@gmail.com',
        pass: process.env.GMAIL_PASSWORD,
      },
    });
  }

  async sendPasswordResetEmail(email: string, token: string) {
    try {
      const user = await this.userService.finduser(email);
      
      if (!user) {
        throw new Error('User not found');
      }
      if (!user.email) {
        throw new Error('User email is not available');
      }

      const resetLink = `http://localhost:3000/reset-password?token=${token}&email=${user.email}`;


      const info = await this.transporter.sendMail({
        from: '"Law Application" <lawapp34@gmail.com>', 
        to: user.email, 
        subject: 'Password Reset Request', 
        html: `<p>You requested a password reset. Click the link below to reset your password:</p><p><a href="${resetLink}">Reset Password</a></p>`,
      });

      console.log('Password reset email sent:', info);
      return { message: 'Password reset email sent successfully' };
    } catch (err) {
      console.error('Error sending reset email:', err);
      throw new Error('Failed to send password reset email.');
    }
  }
  async sendLawyerStatusUpdateEmail(email: string, status: string) {
    try {
      let subject = `Your Lawyer Account Status Update`;
      let message = '';
  
      if (status === 'ACCEPTED') {
        message = `
          <html>
            <head>
              <style>
                body {
                  font-family: Arial, sans-serif;
                  background-color: #f4f4f4;
                  color: #333;
                  padding: 20px;
                }
                .container {
                  width: 600px;
                  margin: 0 auto;
                  background-color: #ffffff;
                  padding: 20px;
                  border-radius: 8px;
                }
                h1 {
                  color: #4CAF50;
                }
                p {
                  font-size: 16px;
                }
                a {
                  color: #3498db;
                  text-decoration: none;
                }
                .footer {
                  margin-top: 20px;
                  text-align: center;
                  font-size: 12px;
                  color: #aaa;
                }
              </style>
            </head>
            <body>
              <div class="container">
                <h1>Your Lawyer Account Status Update</h1>
                <p>Your request to join as a lawyer has been <b>approved</b>. You can now log in and access your account.</p>
                <p><a href="http://localhost:3000/signin">Login Here</a></p>
                <p>Best regards,<br>Law Application Team</p>
                <div class="footer">
                  <p>This email was sent from Law Application. If you have any issues, please contact support.</p>
                </div>
              </div>
            </body>
          </html>
        `;
      } else if (status === 'REFUSED') {
        message = `
          <html>
            <head>
              <style>
                body {
                  font-family: Arial, sans-serif;
                  background-color: #f4f4f4;
                  color: #333;
                  padding: 20px;
                }
                .container {
                  width: 600px;
                  margin: 0 auto;
                  background-color: #ffffff;
                  padding: 20px;
                  border-radius: 8px;
                }
                h1 {
                  color: #e74c3c;
                }
                p {
                  font-size: 16px;
                }
                .footer {
                  margin-top: 20px;
                  text-align: center;
                  font-size: 12px;
                  color: #aaa;
                }
              </style>
            </head>
            <body>
              <div class="container">
                <h1>Your Lawyer Account Status Update</h1>
                <p>Unfortunately, your request to join as a lawyer has been <b>declined</b>. If you believe this is a mistake, please contact our support team.</p>
                <p>Best regards,<br>Law Application Team</p>
                <div class="footer">
                  <p>This email was sent from Law Application. If you have any issues, please contact support.</p>
                </div>
              </div>
            </body>
          </html>
        `;
      }
  
      const info = await this.transporter.sendMail({
        from: '"Administration" <lawapp34@gmail.com>',
        to: email,
        subject: subject,
        html: message,
      });
  
      console.log('Lawyer status update email sent:', info);
      return { message: 'Lawyer status update email sent successfully' };
    } catch (err) {
      console.error('Error sending lawyer status update email:', err);
      throw new Error('Failed to send lawyer status update email.');
    }
  }
}
  /* async Sendclientappointmentstatus(email: string, status: AppointmentStatus) {
  try {
    let subject = `Your Appointment Status Update`;
    let message = '';

 if (status === AppointmentStatus.CONFIRMED) {
      message = `
        <html>
          <head>
            <style>
              body {
                font-family: Arial, sans-serif;
                background-color: #f4f4f4;
                color: #333;
                padding: 20px;
              }
              .container {
                width: 600px;
                margin: 0 auto;
                background-color: #ffffff;
                padding: 20px;
                border-radius: 8px;
              }
              h1 {
                color: #4CAF50;
              }
              p {
                font-size: 16px;
              }
              .footer {
                margin-top: 20px;
                text-align: center;
                font-size: 12px;
                color: #aaa;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>Your Appointment Status Update</h1>
              <p>Your appointment has been <b>confirmed</b>. Please ensure you are available at the scheduled time.</p>
              <p>Best regards,<br>Law Application Team</p>
              <div class="footer">
                <p>This email was sent from Law Application. If you have any questions, please contact support.</p>
              </div>
            </div>
          </body>
        </html>
      `;
    } else if (status === AppointmentStatus.CANCELED) {
      message = `
        <html>
          <head>
            <style>
              body {
                font-family: Arial, sans-serif;
                background-color: #f4f4f4;
                color: #333;
                padding: 20px;
              }
              .container {
                width: 600px;
                margin: 0 auto;
                background-color: #ffffff;
                padding: 20px;
                border-radius: 8px;
              }
              h1 {
                color: #e74c3c;
              }
              p {
                font-size: 16px;
              }
              .footer {
                margin-top: 20px;
                text-align: center;
                font-size: 12px;
                color: #aaa;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>Your Appointment Status Update</h1>
              <p>Unfortunately, your appointment has been <b>canceled</b>. If you need to reschedule, please contact us.</p>
              <p>Best regards,<br>Law Application Team</p>
              <div class="footer">
                <p>This email was sent from Law Application. If you have any questions, please contact support.</p>
              </div>
            </div>
          </body>
        </html>
      `;
    }

    // Send the email
    const info = await this.transporter.sendMail({
      from: '"Lawyer" <lawapp34@gmail.com>',
      to: email,
      subject: subject,
      html: message,
    });

    console.log('Client appointment status email sent:', info);
    return { message: 'Client appointment status email sent successfully' };
  } catch (err) {
    console.error('Error sending client appointment status email:', err);
    throw new Error('Failed to send client appointment status email.');
  }
}}*/
