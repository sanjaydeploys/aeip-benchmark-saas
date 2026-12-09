import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsService } from './notifications.service';
import { MailerService } from '@nestjs-modules/mailer';

describe('NotificationsService', () => {
  let service: NotificationsService;
  let mailer: MailerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationsService,
        {
          provide: MailerService,
          useValue: { sendMail: jest.fn().mockResolvedValue(true) },
        },
      ],
    }).compile();
    service = module.get<NotificationsService>(NotificationsService);
    mailer = module.get<MailerService>(MailerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('sends email notification', async () => {
    await service.sendWelcome('test@example.com');
    expect(mailer.sendMail).toHaveBeenCalled();
  });
});
