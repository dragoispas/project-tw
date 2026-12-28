import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Stack, TextField } from '@atoms';
import { useForm } from 'react-hook-form';

import { fieldError } from '@lib/field';

import { addUnitFoodSchema } from './schemas';
import type { AddUnitFoodFormProps } from './types';

export function AddUnitFoodForm({
  unitId,
  unitName,
  action,
  onSubmit,
}: AddUnitFoodFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addUnitFoodSchema),
    defaultValues: {
      food: '',
    },
  });

  return (
    <Stack
      as='form'
      direction='row'
      align='end'
      gap='xs'
      wrap
      method='post'
      action={action}
      noValidate
      aria-label={`Add food to ${unitName}`}
      onSubmit={handleSubmit(async (values) => {
        await onSubmit(Number(values.food));
        reset({ food: '' });
      })}
    >
      <TextField
        id={`${unitId}-food`}
        label='Add food'
        type='number'
        inputMode='numeric'
        min={1}
        step={1}
        className='w-20'
        error={fieldError(errors.food?.message)}
        {...register('food')}
      />
      <Button type='submit' size='sm'>
        Add
      </Button>
    </Stack>
  );
}
