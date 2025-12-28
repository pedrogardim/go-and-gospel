import { Create, useForm } from "@refinedev/antd";
import { Form, Input, Select } from "antd";

export const ApplicationCreate = () => {
  const { formProps, saveButtonProps } = useForm();

  return (
    <Create saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label="ID Voluntario"
          name="user_id"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label="ID Oportunidad"
          name="opportunity_id"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label="Estado"
          name="status"
          initialValue="pending"
        >
          <Select>
            <Select.Option value="pending">Pendiente</Select.Option>
            <Select.Option value="approved">Aprobado</Select.Option>
            <Select.Option value="denied">Denegado</Select.Option>
          </Select>
        </Form.Item>
        <Form.Item label="Mensaje de Aplicación" name="application_message">
          <Input.TextArea rows={4} />
        </Form.Item>
      </Form>
    </Create>
  );
};

