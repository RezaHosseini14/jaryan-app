'use client';

import { useEffect, useMemo } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import {
  MIN_PASSWORD_LENGTH,
  isSuperAdminRole,
  type ICreateUserInput,
  type IRole,
  type IUpdateUserInput,
  type IUser,
} from '@jaryan/shared';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Icon } from '@/components/ui/icon';
import { getApiErrorMessage } from '@/services/api-client';
import { useTranslations } from '@/lib/i18n/dictionary-provider';

function buildUserFormSchema(
  mode: 'create' | 'edit',
  isSelfEdit: boolean,
  initialEmail: string | undefined,
) {
  return z
    .object({
      email: z.string().trim().email().max(255),
      password:
        mode === 'create'
          ? z.string().min(MIN_PASSWORD_LENGTH)
          : z
              .string()
              .refine(
                (value) => value.length === 0 || value.length >= MIN_PASSWORD_LENGTH,
                `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
              ),
      currentPassword: z.string(),
      firstName: z.string().trim().min(1).max(100),
      lastName: z.string().trim().min(1).max(100),
      roleId: z.string().uuid(),
      isActive: z.enum(['true', 'false']),
    })
    .superRefine((values, context) => {
      if (mode !== 'edit' || !isSelfEdit) {
        return;
      }

      const isPasswordChanging = values.password.length > 0;
      const isEmailChanging =
        initialEmail !== undefined &&
        values.email.trim().toLowerCase() !== initialEmail.toLowerCase();

      if (
        (isPasswordChanging || isEmailChanging) &&
        values.currentPassword.trim().length === 0
      ) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['currentPassword'],
          message: 'Current password is required',
        });
      }
    });
}

type UserFormValues = z.infer<ReturnType<typeof buildUserFormSchema>>;

interface IUserFormProps {
  readonly mode: 'create' | 'edit';
  readonly initialUser?: IUser;
  readonly roles: ReadonlyArray<IRole>;
  readonly canManageRoles: boolean;
  readonly isSelfEdit?: boolean;
  readonly canAssignSuperAdmin?: boolean;
  readonly isSubmitting: boolean;
  readonly error: unknown;
  readonly onSubmit: (input: ICreateUserInput | IUpdateUserInput) => void;
  readonly onCancel: () => void;
}

export function UserForm({
  mode,
  initialUser,
  roles,
  canManageRoles,
  isSelfEdit = false,
  canAssignSuperAdmin = false,
  isSubmitting,
  error,
  onSubmit,
  onCancel,
}: IUserFormProps) {
  const { t } = useTranslations();
  const formSchema = useMemo(
    () => buildUserFormSchema(mode, isSelfEdit, initialUser?.email),
    [initialUser?.email, isSelfEdit, mode],
  );

  const assignableRoles = useMemo(() => {
    const baseRoles = canAssignSuperAdmin
      ? roles
      : roles.filter((role) => !isSuperAdminRole(role.name));

    if (
      initialUser &&
      isSuperAdminRole(initialUser.role.name) &&
      !baseRoles.some((role) => role.id === initialUser.roleId)
    ) {
      const currentRole = roles.find((role) => role.id === initialUser.roleId);

      if (currentRole) {
        return [...baseRoles, currentRole];
      }
    }

    return baseRoles;
  }, [canAssignSuperAdmin, initialUser, roles]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
      currentPassword: '',
      firstName: '',
      lastName: '',
      roleId: assignableRoles[0]?.id ?? '',
      isActive: 'true',
    },
  });

  const watchedPassword = watch('password');
  const watchedEmail = watch('email');
  const showCurrentPassword =
    isSelfEdit &&
    mode === 'edit' &&
    (watchedPassword.length > 0 ||
      (initialUser !== undefined &&
        watchedEmail.trim().toLowerCase() !== initialUser.email.toLowerCase()));

  useEffect(() => {
    if (mode === 'create') {
      reset({
        email: '',
        password: '',
        currentPassword: '',
        firstName: '',
        lastName: '',
        roleId: assignableRoles[0]?.id ?? '',
        isActive: 'true',
      });
      return;
    }

    if (!initialUser) {
      return;
    }

    reset({
      email: initialUser.email,
      password: '',
      currentPassword: '',
      firstName: initialUser.firstName,
      lastName: initialUser.lastName,
      roleId: initialUser.roleId,
      isActive: initialUser.isActive ? 'true' : 'false',
    });
  }, [assignableRoles, initialUser, mode, reset]);

  const errorMessage = error ? getApiErrorMessage(error) : null;

  function toPayload(values: UserFormValues): ICreateUserInput | IUpdateUserInput {
    const isActive = values.isActive === 'true';

    if (mode === 'create') {
      return {
        email: values.email.trim().toLowerCase(),
        password: values.password,
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        roleId: values.roleId,
        isActive,
      };
    }

    const isEmailChanging =
      initialUser !== undefined &&
      values.email.trim().toLowerCase() !== initialUser.email.toLowerCase();
    const isPasswordChanging = values.password.length > 0;
    const currentPassword =
      isSelfEdit && (isEmailChanging || isPasswordChanging)
        ? values.currentPassword
        : undefined;

    const payload: IUpdateUserInput = {
      email: values.email.trim().toLowerCase(),
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      isActive,
      ...(isPasswordChanging ? { password: values.password } : {}),
      ...(currentPassword ? { currentPassword } : {}),
    };

    if (canManageRoles) {
      return {
        ...payload,
        roleId: values.roleId,
      };
    }

    return payload;
  }

  return (
    <form
      className="space-y-5 rounded-2xl border border-border/60 bg-background/40 p-5"
      onSubmit={handleSubmit((values) => onSubmit(toPayload(values)))}
      noValidate
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="user-first-name">{t('dashboardUsers.firstName')}</Label>
          <Input
            id="user-first-name"
            {...register('firstName')}
            aria-invalid={Boolean(errors.firstName)}
          />
          {errors.firstName ? (
            <p className="text-sm text-destructive" role="alert">
              {t('dashboardUsers.firstNameRequired')}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="user-last-name">{t('dashboardUsers.lastName')}</Label>
          <Input
            id="user-last-name"
            {...register('lastName')}
            aria-invalid={Boolean(errors.lastName)}
          />
          {errors.lastName ? (
            <p className="text-sm text-destructive" role="alert">
              {t('dashboardUsers.lastNameRequired')}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="user-email">{t('dashboardUsers.email')}</Label>
          <Input
            id="user-email"
            type="email"
            autoComplete="email"
            {...register('email')}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email ? (
            <p className="text-sm text-destructive" role="alert">
              {t('dashboardUsers.emailInvalid')}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="user-password">{t('dashboardUsers.password')}</Label>
          <Input
            id="user-password"
            type="password"
            autoComplete={mode === 'create' ? 'new-password' : 'new-password'}
            {...register('password')}
            aria-invalid={Boolean(errors.password)}
            placeholder={
              mode === 'edit' ? t('dashboardUsers.passwordOptionalHint') : undefined
            }
          />
          {errors.password ? (
            <p className="text-sm text-destructive" role="alert">
              {t('dashboardUsers.passwordMinLength')}
            </p>
          ) : mode === 'edit' ? (
            <p className="text-xs text-muted-foreground">
              {t('dashboardUsers.passwordOptionalHint')}
            </p>
          ) : null}
        </div>

        {showCurrentPassword ? (
          <div className="space-y-1.5">
            <Label htmlFor="user-current-password">
              {t('dashboardUsers.currentPassword')}
            </Label>
            <Input
              id="user-current-password"
              type="password"
              autoComplete="current-password"
              {...register('currentPassword')}
              aria-invalid={Boolean(errors.currentPassword)}
            />
            {errors.currentPassword ? (
              <p className="text-sm text-destructive" role="alert">
                {t('dashboardUsers.currentPasswordRequired')}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                {t('dashboardUsers.currentPasswordHint')}
              </p>
            )}
          </div>
        ) : null}

        {canManageRoles ? (
          <div className="space-y-1.5">
            <Label htmlFor="user-role">{t('dashboardUsers.role')}</Label>
            <Controller
              name="roleId"
              control={control}
              render={({ field }) => (
                <Select
                  id="user-role"
                  value={field.value}
                  isSearchable
                  triggerClassName={errors.roleId ? 'border-destructive' : undefined}
                  options={assignableRoles.map((role) => ({
                    value: role.id,
                    label: t(`roles.${role.name}`, role.name),
                    icon: <Icon name="users-group-rounded-bold" className="text-base" />,
                  }))}
                  onValueChange={(roleId) => {
                    if (roleId) {
                      field.onChange(roleId);
                    }
                  }}
                />
              )}
            />
            {errors.roleId ? (
              <p className="text-sm text-destructive" role="alert">
                {t('dashboardUsers.roleRequired')}
              </p>
            ) : null}
          </div>
        ) : null}

        {!isSelfEdit ? (
          <div className="space-y-1.5">
            <Label htmlFor="user-status">{t('dashboardUsers.status')}</Label>
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <Select<'true' | 'false'>
                  id="user-status"
                  value={field.value}
                  options={[
                    {
                      value: 'true',
                      label: t('dashboardUsers.statusActive'),
                      icon: <Icon name="eye-bold" className="text-base" />,
                    },
                    {
                      value: 'false',
                      label: t('dashboardUsers.statusInactive'),
                      icon: <Icon name="eye-closed-bold" className="text-base" />,
                    },
                  ]}
                  onValueChange={(isActive) => {
                    if (isActive) {
                      field.onChange(isActive);
                    }
                  }}
                />
              )}
            />
          </div>
        ) : null}
      </div>

      {errorMessage ? (
        <p className="text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          {t('dashboardUsers.cancel')}
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {mode === 'create'
            ? t('dashboardUsers.createSubmit')
            : t('dashboardUsers.updateSubmit')}
        </Button>
      </div>
    </form>
  );
}
