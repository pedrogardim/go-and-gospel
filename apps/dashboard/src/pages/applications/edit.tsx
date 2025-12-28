import { Edit, useForm } from "@refinedev/antd";
import { Form, Input, Select } from "antd";

export const ApplicationEdit = () => {
  const { formProps, saveButtonProps } = useForm();

  return (
    <Edit saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label="Estado"
          name="status"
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
    </Edit>
  );
};

