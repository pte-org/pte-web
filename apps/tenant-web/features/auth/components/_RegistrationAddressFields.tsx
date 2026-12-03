"use client";

import { useMemo, type ReactElement } from "react";
import { Alert, Input, Select } from "@pte/ui";
import type { RegistrationText } from "../constants";
import { usePublicProvinces, usePublicWards } from "../registrationApi";
import type { RegistrationField, RegistrationFieldErrors, RegistrationValues } from "../registrationForm";

interface RegistrationAddressFieldsProps {
  text: RegistrationText;
  values: Pick<RegistrationValues, "provinceCode" | "wardCode" | "address">;
  errors: RegistrationFieldErrors;
  onChange: (field: RegistrationField, value: string) => void;
}

/** Province, ward and street address of the applying organization, from the public location catalog. */
export const RegistrationAddressFields = ({
  text,
  values,
  errors,
  onChange,
}: RegistrationAddressFieldsProps): ReactElement => {
  const provincesQuery = usePublicProvinces();
  const wardsQuery = usePublicWards(values.provinceCode || null);
  const provinceOptions = useMemo(
    () => (provincesQuery.data ?? []).map((option) => ({ value: option.code, label: option.name })),
    [provincesQuery.data],
  );
  const wardOptions = useMemo(
    () => (wardsQuery.data ?? []).map((option) => ({ value: option.code, label: option.name })),
    [wardsQuery.data],
  );
  const wardPlaceholder = values.provinceCode ? text.wardPlaceholder : text.wardRequiresProvince;

  return (
    <div className="space-y-5">
      {(provincesQuery.isError || wardsQuery.isError) && <Alert tone="error">{text.locationLoadFailed}</Alert>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          id="provinceCode"
          plainLabel
          label={text.provinceLabel}
          placeholder={text.provincePlaceholder}
          options={provinceOptions}
          value={values.provinceCode}
          disabled={provincesQuery.isLoading}
          onChange={(event) => onChange("provinceCode", event.target.value)}
          error={errors.provinceCode ? text[errors.provinceCode] : undefined}
          required
        />
        <Select
          id="wardCode"
          plainLabel
          label={text.wardLabel}
          placeholder={wardPlaceholder}
          options={wardOptions}
          value={values.wardCode}
          disabled={!values.provinceCode || wardsQuery.isLoading}
          onChange={(event) => onChange("wardCode", event.target.value)}
          error={errors.wardCode ? text[errors.wardCode] : undefined}
          required
        />
        <div className="sm:col-span-2">
          <Input
            id="address"
            plainLabel
            label={text.addressLabel}
            placeholder={text.addressPlaceholder}
            autoComplete="street-address"
            maxLength={255}
            value={values.address}
            onChange={(event) => onChange("address", event.target.value)}
            error={errors.address ? text[errors.address] : undefined}
            required
          />
        </div>
      </div>
    </div>
  );
};
