import { Create, useForm } from "@refinedev/antd";
import { Form, Input, InputNumber } from "antd";

export const VerificationCreate = () => {
  const { formProps, saveButtonProps } = useForm();

  return (
    <Create saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item label="Descripción" name="description">
          <Input.TextArea rows={3} />
        </Form.Item>
        <Form.Item label="ID Usuario Creador" name="created_by_user_id">
          <Input />
        </Form.Item>
        <Form.Item label="Límite de Uso" name="usage_limit">
          <InputNumber min={0} />
        </Form.Item>
      </Form>
    </Create>
  );
};

