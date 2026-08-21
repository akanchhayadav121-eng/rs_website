import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const requestId =
      (context.switchToHttp().getRequest().headers['x-request-id'] as string) ||
      crypto.randomUUID();

    return next.handle().pipe(
      map((data) => {
        if (data && typeof data === 'object' && 'success' in data) {
          return { ...data, meta: { ...(data.meta || {}), timestamp: new Date().toISOString(), requestId } };
        }

        if (data && typeof data === 'object' && 'pagination' in data) {
          const { data: items, pagination, ...rest } = data as Record<string, unknown>;
          return {
            success: true,
            data: items,
            pagination,
            meta: { timestamp: new Date().toISOString(), requestId },
            ...rest,
          };
        }

        return {
          success: true,
          data,
          meta: { timestamp: new Date().toISOString(), requestId },
        };
      }),
    );
  }
}
