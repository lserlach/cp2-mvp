"use client";

import { useMemo, useState } from "react";
import type { PaymentScheduleFormat, ProposalStage } from "@/types";
import type { CustomPaymentRow } from "@/lib/proposals/payment-schedule";
import { buildPaymentScheduleRows } from "@/lib/proposals/payment-schedule";
import { formatCurrency, formatDateTime } from "@/lib/format";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PublicProposalButton } from "@/components/proposals/public/public-proposal-button";
import {
  EMPTY_COMPANY_DETAILS,
  EMPTY_INDIVIDUAL_DETAILS,
  generateCheckoutPayment,
  getCheckoutPayerLabel,
  validateCompanyDetails,
  validateIndividualDetails,
  type CheckoutDetails,
  type CheckoutPayerType,
  type CheckoutStep,
  type CompanyCheckoutDetails,
  type GeneratedCheckoutPayment,
  type IndividualCheckoutDetails,
} from "@/lib/proposals/public-checkout";
import { ArrowLeft, Buildings, CheckCircle, CreditCard, User } from "@phosphor-icons/react";
import styles from "./public-pricing-checkout-dialog.module.css";

interface PublicPricingCheckoutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  proposalSlug: string;
  proposalTitle: string;
  totalCost: number;
  stages: ProposalStage[];
  workStartDate?: string;
  paymentScheduleFormat?: PaymentScheduleFormat;
  customPaymentRows?: CustomPaymentRow[];
}

const STEP_LABELS: Record<CheckoutStep, string> = {
  "payer-type": "Тип плательщика",
  details: "Данные",
  payment: "Оплата",
  success: "Готово",
};

function CheckoutStepIndicator({ step }: { step: CheckoutStep }) {
  const steps: CheckoutStep[] = ["payer-type", "details", "payment", "success"];
  const currentIndex = steps.indexOf(step);

  return (
    <ol className={styles.steps} aria-label="Шаги оформления">
      {steps.slice(0, 3).map((item, index) => {
        const isActive = item === step;
        const isComplete = currentIndex > index || step === "success";

        return (
          <li
            key={item}
            className={`${styles.stepItem} ${isActive ? styles.stepItemActive : ""} ${isComplete ? styles.stepItemComplete : ""}`}
          >
            <span className={styles.stepDot}>{index + 1}</span>
            <span className={styles.stepLabel}>{STEP_LABELS[item]}</span>
          </li>
        );
      })}
    </ol>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className={styles.fieldError}>{message}</p>;
}

export function PublicPricingCheckoutDialog({
  open,
  onOpenChange,
  proposalSlug,
  proposalTitle,
  totalCost,
  stages,
  workStartDate,
  paymentScheduleFormat = "fifty_fifty",
  customPaymentRows = [],
}: PublicPricingCheckoutDialogProps) {
  const [step, setStep] = useState<CheckoutStep>("payer-type");
  const [payerType, setPayerType] = useState<CheckoutPayerType | null>(null);
  const [individualDetails, setIndividualDetails] =
    useState<IndividualCheckoutDetails>(EMPTY_INDIVIDUAL_DETAILS);
  const [companyDetails, setCompanyDetails] = useState<CompanyCheckoutDetails>(EMPTY_COMPANY_DETAILS);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [payment, setPayment] = useState<GeneratedCheckoutPayment | null>(null);

  const paymentSchedule = useMemo(
    () =>
      buildPaymentScheduleRows({
        format: paymentScheduleFormat,
        workStartDate: workStartDate ?? "",
        stages,
        customRows: customPaymentRows,
      }),
    [customPaymentRows, paymentScheduleFormat, stages, workStartDate]
  );

  const firstPayment = paymentSchedule[0];
  const checkoutAmount = firstPayment?.amount ?? totalCost;
  const checkoutLabel = firstPayment?.label ?? "Полная оплата по предложению";

  const resetState = () => {
    setStep("payer-type");
    setPayerType(null);
    setIndividualDetails(EMPTY_INDIVIDUAL_DETAILS);
    setCompanyDetails(EMPTY_COMPANY_DETAILS);
    setFieldErrors({});
    setLoading(false);
    setPayment(null);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      resetState();
    }
    onOpenChange(nextOpen);
  };

  const handleSelectPayerType = (type: CheckoutPayerType) => {
    setPayerType(type);
    setFieldErrors({});
    setStep("details");
  };

  const handleSubmitDetails = () => {
    if (!payerType) return;

    if (payerType === "individual") {
      const errors = validateIndividualDetails(individualDetails);
      setFieldErrors(errors as Record<string, string>);
      if (Object.keys(errors).length > 0) return;
    } else {
      const errors = validateCompanyDetails(companyDetails);
      setFieldErrors(errors as Record<string, string>);
      if (Object.keys(errors).length > 0) return;
    }

    setStep("payment");
  };

  const handleGeneratePayment = async () => {
    if (!payerType) return;

    const payer: CheckoutDetails =
      payerType === "individual"
        ? { payerType: "individual", data: individualDetails }
        : { payerType: "company", data: companyDetails };

    setLoading(true);
    try {
      const generated = await generateCheckoutPayment({
        proposalSlug,
        proposalTitle,
        payer,
        amount: checkoutAmount,
        paymentLabel: checkoutLabel,
      });
      setPayment(generated);
    } finally {
      setLoading(false);
    }
  };

  const handlePay = () => {
    setStep("success");
  };

  const payerSummary: CheckoutDetails | null = payerType
    ? payerType === "individual"
      ? { payerType: "individual", data: individualDetails }
      : { payerType: "company", data: companyDetails }
    : null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className={`${styles.dialog} sm:max-w-lg`} showCloseButton>
        <DialogHeader className={styles.header}>
          <DialogTitle className={styles.title}>Оформление заказа</DialogTitle>
          <DialogDescription className={styles.description}>
            {proposalTitle} · {formatCurrency(checkoutAmount)}
          </DialogDescription>
        </DialogHeader>

        {step !== "success" ? <CheckoutStepIndicator step={step} /> : null}

        {step === "payer-type" ? (
          <div className={styles.panel}>
            <p className={styles.panelLead}>Выберите, от чьего имени оформляется оплата</p>
            <div className={styles.payerGrid}>
              <button
                type="button"
                className={styles.payerCard}
                onClick={() => handleSelectPayerType("individual")}
              >
                <span className={styles.payerIcon} aria-hidden>
                  <User size={24} weight="duotone" />
                </span>
                <span className={styles.payerTitle}>Физическое лицо</span>
                <span className={styles.payerHint}>ФИО, email и телефон</span>
              </button>

              <button
                type="button"
                className={styles.payerCard}
                onClick={() => handleSelectPayerType("company")}
              >
                <span className={styles.payerIcon} aria-hidden>
                  <Buildings size={24} weight="duotone" />
                </span>
                <span className={styles.payerTitle}>Юридическое лицо</span>
                <span className={styles.payerHint}>Только ИНН</span>
              </button>
            </div>
          </div>
        ) : null}

        {step === "details" && payerType === "individual" ? (
          <div className={styles.panel}>
            <button
              type="button"
              className={styles.backButton}
              onClick={() => setStep("payer-type")}
            >
              <ArrowLeft size={16} weight="bold" />
              Назад
            </button>

            <div className={styles.formGrid}>
              <div className={styles.field}>
                <Label htmlFor="checkout-full-name">ФИО</Label>
                <Input
                  id="checkout-full-name"
                  value={individualDetails.fullName}
                  onChange={(event) =>
                    setIndividualDetails((prev) => ({ ...prev, fullName: event.target.value }))
                  }
                  placeholder="Иванов Иван Иванович"
                />
                <FieldError message={fieldErrors.fullName} />
              </div>

              <div className={styles.field}>
                <Label htmlFor="checkout-email">Email</Label>
                <Input
                  id="checkout-email"
                  type="email"
                  value={individualDetails.email}
                  onChange={(event) =>
                    setIndividualDetails((prev) => ({ ...prev, email: event.target.value }))
                  }
                  placeholder="name@example.com"
                />
                <FieldError message={fieldErrors.email} />
              </div>

              <div className={styles.field}>
                <Label htmlFor="checkout-phone">Телефон</Label>
                <Input
                  id="checkout-phone"
                  type="tel"
                  value={individualDetails.phone}
                  onChange={(event) =>
                    setIndividualDetails((prev) => ({ ...prev, phone: event.target.value }))
                  }
                  placeholder="+7 (999) 123-45-67"
                />
                <FieldError message={fieldErrors.phone} />
              </div>
            </div>

            <PublicProposalButton className={styles.primaryAction} onClick={handleSubmitDetails}>
              Продолжить к оплате
            </PublicProposalButton>
          </div>
        ) : null}

        {step === "details" && payerType === "company" ? (
          <div className={styles.panel}>
            <button
              type="button"
              className={styles.backButton}
              onClick={() => setStep("payer-type")}
            >
              <ArrowLeft size={16} weight="bold" />
              Назад
            </button>

            <div className={styles.formGrid}>
              <div className={styles.field}>
                <Label htmlFor="checkout-inn">ИНН</Label>
                <Input
                  id="checkout-inn"
                  inputMode="numeric"
                  value={companyDetails.inn}
                  onChange={(event) =>
                    setCompanyDetails({ inn: event.target.value.replace(/[^\d\s]/g, "") })
                  }
                  placeholder="7700000000"
                />
                <FieldError message={fieldErrors.inn} />
              </div>
            </div>

            <PublicProposalButton className={styles.primaryAction} onClick={handleSubmitDetails}>
              Продолжить к оплате
            </PublicProposalButton>
          </div>
        ) : null}

        {step === "payment" ? (
          <div className={styles.panel}>
            <button
              type="button"
              className={styles.backButton}
              onClick={() => {
                setPayment(null);
                setStep("details");
              }}
            >
              <ArrowLeft size={16} weight="bold" />
              Назад
            </button>

            {payerSummary ? (
              <div className={styles.summaryCard}>
                <span className={styles.summaryLabel}>Плательщик</span>
                <span className={styles.summaryValue}>{getCheckoutPayerLabel(payerSummary)}</span>
              </div>
            ) : null}

            <div className={styles.summaryCard}>
              <span className={styles.summaryLabel}>Сумма к оплате</span>
              <span className={styles.summaryAmount}>{formatCurrency(checkoutAmount)}</span>
              <span className={styles.summaryHint}>{checkoutLabel}</span>
            </div>

            {!payment ? (
              <PublicProposalButton
                className={styles.primaryAction}
                disabled={loading}
                onClick={() => void handleGeneratePayment()}
              >
                {loading ? "Формируем счёт..." : "Сформировать счёт на оплату"}
              </PublicProposalButton>
            ) : (
              <div className={styles.paymentReady}>
                <div className={styles.paymentMeta}>
                  <CreditCard size={20} weight="duotone" />
                  <div>
                    <p className={styles.paymentTitle}>Счёт {payment.invoiceNumber} готов</p>
                    <p className={styles.paymentSubtitle}>
                      Сформирован {formatDateTime(payment.createdAt)}
                    </p>
                  </div>
                </div>

                <a
                  href={payment.paymentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.paymentLink}
                >
                  {payment.paymentUrl}
                </a>

                <PublicProposalButton className={styles.primaryAction} onClick={handlePay}>
                  Оплатить {formatCurrency(payment.amount)}
                </PublicProposalButton>

                <p className={styles.paymentNote}>
                  Демо-режим: ссылка и оплата имитируются локально, без реального списания средств.
                </p>
              </div>
            )}
          </div>
        ) : null}

        {step === "success" ? (
          <div className={`${styles.panel} ${styles.successPanel}`}>
            <span className={styles.successIcon} aria-hidden>
              <CheckCircle size={48} weight="fill" />
            </span>
            <h3 className={styles.successTitle}>Оплата принята</h3>
            <p className={styles.successText}>
              {payment
                ? `Платёж ${payment.invoiceNumber} на сумму ${formatCurrency(payment.amount)} успешно проведён.`
                : "Платёж успешно проведён."}
            </p>
            <PublicProposalButton className={styles.primaryAction} onClick={() => handleOpenChange(false)}>
              Закрыть
            </PublicProposalButton>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
