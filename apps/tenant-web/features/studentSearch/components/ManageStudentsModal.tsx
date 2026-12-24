"use client";

import { useState, type FormEvent, type ReactElement } from "react";
import {
  Alert,
  Button,
  Checkbox,
  DateInput,
  Input,
  Modal,
  Select,
  Tabs,
  type TabItem,
  useToast,
  useToastOnChange,
} from "@pte/ui";
import { ApiError } from "@pte/api-client";
import type { TenantClassOption } from "@/features/classes/api";
import { errorMessage } from "@/features/examoperations/errorMessage";
import { useRosterImportText } from "@/features/examoperations/hooks/useRosterImportText";
import { rosterServerIssues } from "@/features/examoperations/rosterServerIssues";
import type { RosterRow } from "@/features/examoperations/types";
import { NewStudentPhotoField } from "@/features/studentPhoto/components/NewStudentPhotoField";
import { useStudentPhotoText } from "@/features/studentPhoto/hooks/useStudentPhotoText";
import { createThenAttachPhoto } from "@/features/studentPhoto/utils";
import { useManageStudentsText } from "../hooks/useManageStudentsText";
import { useCreateTenantStudents, useUploadStudentPhoto } from "../api";
import { CreationResult, type CreationResultData } from "./_CreationResult";
import { ImportStudentsPanel } from "./_ImportStudentsPanel";

type ManageStudentsMode = "add" | "import";

interface ManageStudentsModalProps {
  open: boolean;
  initialMode: ManageStudentsMode;
  availableClasses: TenantClassOption[];
  classesLoading: boolean;
  classesError: unknown;
  onClose: () => void;
}

type AddStudentFormState = RosterRow;

const EMPTY_FORM: AddStudentFormState = {
  email: "",
  fullName: "",
  studentCode: "",
  className: "",
  phone: "",
  dateOfBirth: "",
};

const isManageStudentsMode = (value: string): value is ManageStudentsMode =>
  value === "add" || value === "import";

export const ManageStudentsModal = ({
  open,
  initialMode,
  availableClasses,
  classesLoading,
  classesError,
  onClose,
}: ManageStudentsModalProps): ReactElement => {
  const [mode, setMode] = useState<ManageStudentsMode>(initialMode);
  const [form, setForm] = useState<AddStudentFormState>(EMPTY_FORM);
  const [selectedClassPublicId, setSelectedClassPublicId] = useState("");
  const [result, setResult] = useState<CreationResultData>();
  const [photo, setPhoto] = useState<File | null>(null);
  const [sendCredentialsEmail, setSendCredentialsEmail] = useState(true);
  const { showToast } = useToast();
  const createStudents = useCreateTenantStudents();
  const uploadPhoto = useUploadStudentPhoto();
  const photoText = useStudentPhotoText();
  const MANAGE_STUDENTS_TEXT = useManageStudentsText();
  const rosterText = useRosterImportText();
  // Field issues the server returns stay listed in the form; any other rejection is reported as a toast.
  const serverIssues = createStudents.error ? rosterServerIssues(createStudents.error, [form]) : [];
  useToastOnChange(
    serverIssues.length === 0 ? createStudents.error : null,
    createFailureMessage(createStudents.error, rosterText),
    "error",
  );
  useToastOnChange(uploadPhoto.error, photoText.uploadFailedAfterCreate, "warning");
  const modeTabs: readonly TabItem[] = [
    { id: "add", label: MANAGE_STUDENTS_TEXT.tabAdd },
    { id: "import", label: MANAGE_STUDENTS_TEXT.tabImport },
  ];

  const classOptions = availableClasses.map((studentClass) => ({
    value: studentClass.classPublicId,
    label: MANAGE_STUDENTS_TEXT.classOptionLabel(
      studentClass.className,
      studentClass.programName,
      studentClass.status,
    ),
    disabled: studentClass.status !== "ACTIVE",
  }));

  const handleFormChange = (field: keyof AddStudentFormState, value: string): void => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const handleClassChange = (classPublicId: string): void => {
    const selectedClass = availableClasses.find(
      (studentClass) => studentClass.classPublicId === classPublicId,
    );
    setSelectedClassPublicId(classPublicId);
    handleFormChange("className", selectedClass?.className ?? "");
  };

  const handleModeChange = (nextMode: string): void => {
    if (!isManageStudentsMode(nextMode)) return;
    setMode(nextMode);
    createStudents.reset();
    uploadPhoto.reset();
    setResult(undefined);
  };

  const handleAdd = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setResult(undefined);
    uploadPhoto.reset();
    void createThenAttachPhoto(
      () => createStudents.mutateAsync({ rows: [form], sendCredentialsEmail }),
      (response) => {
        setResult({ created: response.created, skipped: response.skipped });
        const count = response.created.length;
        showToast(
          count > 0 ? MANAGE_STUDENTS_TEXT.accountsCreated(count) : MANAGE_STUDENTS_TEXT.noAccountsCreated,
          { tone: count > 0 ? "success" : "warning" },
        );
        setForm(EMPTY_FORM);
        setSelectedClassPublicId("");
        // A skipped row keeps the chosen photo for the next try.
        if (response.created.length > 0) setPhoto(null);
      },
      photo ? (publicId) => uploadPhoto.mutateAsync({ publicId, file: photo }) : null,
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={MANAGE_STUDENTS_TEXT.title}
      size="xl"
      footer={
        <Button type="button" variant="secondary" onClick={onClose}>
          {MANAGE_STUDENTS_TEXT.close}
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <Tabs
          id="manage-students-tabs"
          items={modeTabs}
          value={mode}
          onChange={handleModeChange}
          ariaLabel={MANAGE_STUDENTS_TEXT.title}
          activeVariant="primary"
        />
        {serverIssues.length > 0 && mode === "add" && (
          <Alert tone="error">
            <ul className="list-disc pl-4">
              {serverIssues.map((issue) => (
                <li key={`${issue.row}-${issue.field}`}>
                  <span className="font-medium">{rosterText.fieldLabel(issue.field)}:</span>{" "}
                  {rosterText.issueMessage(issue.message)}
                </li>
              ))}
            </ul>
          </Alert>
        )}

        {mode === "add" ? (
          <form onSubmit={handleAdd} noValidate className="flex flex-col gap-4">
            <NewStudentPhotoField file={photo} onChange={setPhoto} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label={MANAGE_STUDENTS_TEXT.emailLabel}
                type="email"
                required
                value={form.email}
                onChange={(event) => handleFormChange("email", event.target.value)}
              />
              <Input
                label={MANAGE_STUDENTS_TEXT.fullNameLabel}
                required
                value={form.fullName}
                onChange={(event) => handleFormChange("fullName", event.target.value)}
              />
              <Input
                label={MANAGE_STUDENTS_TEXT.studentCodeLabel}
                value={form.studentCode}
                onChange={(event) => handleFormChange("studentCode", event.target.value)}
              />
              <Select
                id="manage-student-class"
                label={MANAGE_STUDENTS_TEXT.classLabel}
                value={selectedClassPublicId}
                options={classOptions}
                placeholder={
                  classesLoading
                    ? MANAGE_STUDENTS_TEXT.classLoading
                    : MANAGE_STUDENTS_TEXT.classPlaceholder
                }
                disabled={classesLoading || Boolean(classesError)}
                error={classesError ? MANAGE_STUDENTS_TEXT.classLoadFailed : undefined}
                searchable
                searchPlaceholder={MANAGE_STUDENTS_TEXT.classSearchPlaceholder}
                noOptionsMessage={MANAGE_STUDENTS_TEXT.classNoOptions}
                onChange={(event) => handleClassChange(event.target.value)}
              />
              <Input
                label={MANAGE_STUDENTS_TEXT.phoneLabel}
                value={form.phone}
                onChange={(event) => handleFormChange("phone", event.target.value)}
              />
              <DateInput
                label={MANAGE_STUDENTS_TEXT.dateOfBirthLabel}
                value={form.dateOfBirth}
                allowTextInput
                onChange={(event) => handleFormChange("dateOfBirth", event.target.value)}
              />
            </div>
            <Checkbox
              id="manage-student-send-credentials"
              label={rosterText.sendCredentialsLabel}
              helperText={rosterText.sendCredentialsHelper}
              checked={sendCredentialsEmail}
              onChange={(event) => setSendCredentialsEmail(event.target.checked)}
            />
            <div>
              <Button
                type="submit"
                isLoading={createStudents.isPending || uploadPhoto.isPending}
                loadingText={
                  uploadPhoto.isPending ? photoText.uploading : MANAGE_STUDENTS_TEXT.adding
                }
              >
                {MANAGE_STUDENTS_TEXT.addSubmit}
              </Button>
            </div>
          </form>
        ) : (
          <ImportStudentsPanel onCreated={(created, skipped) => setResult({ created, skipped })} />
        )}

        {result && <CreationResult result={result} />}
      </div>
    </Modal>
  );
};

/** The message for a rejected add that carries no field issues. */
function createFailureMessage(
  error: unknown,
  rosterText: ReturnType<typeof useRosterImportText>,
): string | undefined {
  if (!error) return undefined;
  if (rosterText.locale !== "vi" || !(error instanceof ApiError)) {
    return errorMessage(error, rosterText.genericError);
  }
  if (error.code === "EMAIL_ALREADY_USED") return rosterText.skippedReasonMessage("EMAIL_ALREADY_USED");
  if (error.kind === "network" || error.status === 0) {
    return "Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng và thử lại.";
  }
  return rosterText.genericError;
}
