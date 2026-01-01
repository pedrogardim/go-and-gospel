import { Create, useForm } from "@refinedev/antd";
import { Form, Input, Select } from "antd";

export const ApplicationCreate = () => {
  const { formProps, saveButtonProps } = useForm();

  return (
    <Create saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label="ID Voluntário"
          name="user_id"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label="ID Oportunidade"
          name="opportunity_id"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label="Status"
          name="status"
          initialValue="pending"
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
    </Create>
  );
};

