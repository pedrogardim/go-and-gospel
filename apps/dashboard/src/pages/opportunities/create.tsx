import { Create, useForm } from "@refinedev/antd";
import { Form, Input, DatePicker, InputNumber, Switch } from "antd";

export const OpportunityCreate = () => {
  const { formProps, saveButtonProps } = useForm();

  return (
    <Create saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label="ID Organización"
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
          label="Descripción"
          name="description"
          rules={[{ required: true }]}
        >
          <Input.TextArea rows={6} />
        </Form.Item>
        <Form.Item label="Dirección" name="location_address">
          <Input.TextArea rows={2} />
        </Form.Item>
        <Form.Item label="Fecha Inicio" name="start_date">
          <DatePicker />
        </Form.Item>
        <Form.Item label="Fecha Fin" name="end_date">
          <DatePicker />
        </Form.Item>
        <Form.Item label="Duración (horas)" name="duration">
          <InputNumber min={0} />
        </Form.Item>
        <Form.Item label="Vacantes" name="vacancies">
          <InputNumber min={0} />
        </Form.Item>
        <Form.Item label="País" name="country">
          <Input />
        </Form.Item>
        <Form.Item label="Aprobado" name="approved" valuePropName="checked">
          <Switch />
        </Form.Item>
        <Form.Item label="Activo" name="active" valuePropName="checked">
          <Switch />
        </Form.Item>
        <Form.Item label="Nombre Contacto" name="contact_name">
          <Input />
        </Form.Item>
        <Form.Item label="Email Contacto" name="contact_email">
          <Input type="email" />
        </Form.Item>
        <Form.Item label="Teléfono Contacto" name="contact_phone">
          <Input />
        </Form.Item>
      </Form>
    </Create>
  );
};

