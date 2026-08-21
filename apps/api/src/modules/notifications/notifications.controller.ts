import { Controller, Get, Put, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { User } from '../../common/decorators/user.decorator';
import type { JwtPayload } from '../../common/decorators/user.decorator';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private notifications: NotificationsService) {}

  @Get()
  list(@User() user: JwtPayload) {
    return this.notifications.listForUser(user.sub);
  }

  @Get('unread-count')
  unreadCount(@User() user: JwtPayload) {
    return this.notifications.unreadCount(user.sub);
  }

  @Put('read-all')
  markAllRead(@User() user: JwtPayload) {
    return this.notifications.markAllRead(user.sub);
  }

  @Put(':id/read')
  markRead(@User() user: JwtPayload, @Param('id') id: string) {
    return this.notifications.markRead(user.sub, id);
  }
}
