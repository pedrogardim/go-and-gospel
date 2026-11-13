import { Edit, useForm } from "@refinedev/antd";
import { Form, Input, Select } from "antd";

export const InterestSuggestionEdit = () => {
  const { formProps, saveButtonProps } = useForm();

  return (
    <Edit saveButtonProps={saveButtonProps}>
      <Form
        {...formProps}
        layout="vertical"
        onFinish={(values) => {
          formProps.onFinish?.({
            ...values,
            reviewed_at: new Date().toISOString(),
          });
        }}
      >
        <Form.Item label="Sugestão" name="suggested_name" rules={[{ required: true }]}>
          <Input disabled />
        </Form.Item>
        <Form.Item label="Status" name="status" rules={[{ required: true }]}>
          <Select
            options={[
              { label: "Pending", value: "pending" },
              { label: "Approved", value: "approved" },
              { label: "Rejected", value: "rejected" },
            ]}
          />
        </Form.Item>
        <Form.Item
          label="Notas do admin"
          name="admin_notes"
          extra="Se aprovar, crie também a habilidade correspondente em Habilidades."
        >
          <Input.TextArea rows={4} />
        </Form.Item>
      </Form>
    </Edit>
  );
};
