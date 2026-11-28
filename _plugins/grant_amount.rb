module Jekyll
  module GrantAmount
    def grouped_amount(value)
      value.to_s.gsub(/(\d)(?=(?:\d{3})+\z)/, '\1,')
    end
  end
end

Liquid::Template.register_filter(Jekyll::GrantAmount)
