import { Create, useForm } from "@refinedev/antd";
import { Form, Input, DatePicker, InputNumber, Switch } from "antd";

export const OpportunityCreate = () => {
  const { formProps, saveButtonProps } = useForm();

  return (
    <Create saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label="ID Organização"
          name="org_user_id"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label="Título"
          name="title"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label="Descrição"
          name="description"
          rules={[{ required: true }]}
        >
          <Input.TextArea rows={6} />
        </Form.Item>
        <Form.Item label="Endereço" name="location_address">
          <Input.TextArea rows={2} />
        </Form.Item>
        <Form.Item label="Data Início" name="start_date">
          <DatePicker />
        </Form.Item>
        <Form.Item label="Data Fim" name="end_date">
          <DatePicker />
        </Form.Item>
        <Form.Item label="Duração (horas)" name="duration">
          <InputNumber min={0} />
        </Form.Item>
        <Form.Item label="Vagas" name="vacancies">
          <InputNumber min={0} />
        </Form.Item>
        <Form.Item label="País" name="country">
          <Input />
        </Form.Item>
        <Form.Item label="Aprovado" name="approved" valuePropName="checked">
          <Switch />
        </Form.Item>
        <Form.Item label="Ativo" name="active" valuePropName="checked">
          <Switch />
        </Form.Item>
        <Form.Item label="Nome do Contato" name="contact_name">
          <Input />
        </Form.Item>
        <Form.Item label="Email do Contato" name="contact_email">
          <Input type="email" />
        </Form.Item>
        <Form.Item label="Telefone do Contato" name="contact_phone">
          <Input />
        </Form.Item>
      </Form>
    </Create>
  );
};

