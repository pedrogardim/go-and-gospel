import { Edit, useForm } from "@refinedev/antd";
import { Form, Input, Select } from "antd";

export const ApplicationEdit = () => {
  const { formProps, saveButtonProps } = useForm();

  return (
    <Edit saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label="Status"
          name="status"
        >
          <Select>
            <Select.Option value="pending">Pendente</Select.Option>
            <Select.Option value="approved">Aprovada</Select.Option>
            <Select.Option value="denied">Negada</Select.Option>
          </Select>
        </Form.Item>
        <Form.Item label="Mensagem da Candidatura" name="application_message">
          <Input.TextArea rows={4} />
        </Form.Item>
      </Form>
    </Edit>
  );
};

